Here is a casual, easy-to-read walkthrough of how I designed my Spring Boot API, written from my perspective and skipping the testing details, just like you asked!

---

# Behind the Scenes: How I Built the Creator Directory API

This is a quick look under the hood at how I designed my Multi-Tenant Creator Directory API. I built this using Spring Boot and focused heavily on a clean, layered architecture to keep everything secure and organized.

## 1. How the Code is Organized

I set up the app like a well-secured building. Every request has to pass through specific checkpoints before it can do anything:

* **The Interceptor:** This is the front door security guard. It checks your `X-User-Id` header to see who you are.
* **The Context:** Once you pass security, you get a temporary visitor badge (`TenantContext`) that holds your agency ID.
* **The Controller:** The receptionist that takes your request and routes it.
* **The Service:** The brain of the operation where all my business rules live.
* **The Repository:** The vault. This is the only part allowed to talk to the PostgreSQL database.

## 2. How I Organized the Data

I broke the system down into four main pieces:

* **Agency:** The tenant (the company using the app). Each one has a name and a subscription plan (Free or Pro).
* **User:** The people working at the agency. Every user belongs to exactly one agency and has a specific role (Owner, Admin, or Member).
* **Creator:** The influencers in the directory. These are global and don't belong to any single agency.
* **The "Link" (AgencyCreatorLink):** This is my secret sauce. Instead of putting an agency ID directly on a Creator, I built a "bridge" between them. This bridge holds the specific agency, the creator, and the agency's private notes.

## 3. The "Invisible Wall" (Keeping Data Private)

Making sure agencies couldn't see each other's data was my absolute top priority. I built a three-step lockdown process:

1. **Checking ID at the door:** Every single request must include an `X-User-Id`. My Interceptor grabs this, verifies the user exists, and figures out which agency they belong to.
2. **The sticky note:** After figuring out who you are, the app writes your agency ID on a temporary, secure sticky note (`TenantContext`) that follows your request around. As soon as your request is done, that note is destroyed so it doesn't accidentally leak to the next person.
3. **The vault lockdown:** My database layer (the Repository) *never* trusts the user to tell it which agency they belong to. Instead, it pulls the agency ID directly from that secure sticky note. Because this happens automatically, it's structurally impossible for me to accidentally write a query that leaks another tenant's data!

## 4. Shared Creators, Private Notes

Here is a fun scenario: what happens if Nova Talent and Bright Star Agency both discover a creator named Priya Sharma?

I designed it so there is only one global profile for Priya. Both agencies get linked to her, but each agency gets its own private folder (the `AgencyCreatorLink`).

* Nova Talent's notes might say: *"Great for skincare campaigns."*
* Bright Star's notes might say: *"Booked for Q1 shoot."*

Nova can't see Bright Star's notes, and Bright Star can't see Nova's. If an entirely different agency searches for Priya but hasn't added her yet, the API just returns a 404 Not Found.

## 5. Who Can Do What

I set up three simple roles, which my Service layer checks before allowing an action:

* **Owner:** Has the keys to the castle.
* **Admin:** Can manage the creators and invite new users to the agency.
* **Member:** Can only manage creators. If a Member tries to invite a new user, the app shuts them down with a `403 Forbidden` error.

## 6. The Free Plan Limit

I added a strict limit: Free agencies can only link up to 5 creators.

Before the app lets an agency save a new creator, it does a quick background check. It looks at the agency's plan and counts how many creators they already have. If a Free agency tries to add creator number six, the app rejects it immediately. Pro agencies, of course, have no limits.

## 7. Stopping Spammers (Rate Limiting)

To keep the API from crashing if someone goes crazy with requests, I built a simple memory-based rate limiter.

I gave every agency an allowance of 50 requests per minute. The app keeps a running tally in the background. If an agency hits 51 requests within 60 seconds, it temporarily locks them out with a `429 Too Many Requests` error until the minute resets.

## 8. Checking the Data

Before the app even tries to process a request, it runs it through a validator. If someone tries to create a user without an email address, or update a creator with completely broken data, the app rejects it right at the door.

## 9. A Few Design Calls I Made

When building this, I had to make a few executive decisions on how things should behave:

* When you update a creator, you are updating their global, shared facts (like their handle) AND your agency's private notes at the same time.
* If you "delete" a creator, it doesn't actually delete the human from the database! It just deletes *your agency's link* to them.
* A creator is only fully wiped from the database if zero agencies are linked to them anymore.

## 10. What I'd Build Next

If I had more time to keep expanding this, here is what I'd tackle next:

* Adding Row-Level Security (RLS) directly in PostgreSQL for an extra layer of database armor.
* Moving my rate limiter to Redis so it works perfectly if I scale to multiple servers.
* Upgrading the simple header authentication to full JWTs.
* Adding a Swagger/OpenAPI page so the endpoints are fully documented and interactive.
* Building a CI/CD pipeline using GitHub Actions to automate my deployments.