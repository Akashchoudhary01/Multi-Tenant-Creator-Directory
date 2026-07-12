const catchAsync = require('../utils/catchAsync');
const userService = require('../services/user.service');

const create = catchAsync(async (req, res) => {
  const user = await userService.createUser(req.agencyId, req.body);
  res.status(201).json({ success: true, data: user });
});

const list = catchAsync(async (req, res) => {
 
  const { items, meta } = await userService.listUsers(
  req.agencyId,
  req.validatedQuery || req.query
);
  res.status(200).json({ success: true, data: items, meta });
});



const getOne = catchAsync(async (req, res) => {
  const user = await userService.getUser(req.agencyId, req.params.id);
  res.status(200).json({ success: true, data: user });
});

const update = catchAsync(async (req, res) => {
  const user = await userService.updateUser(req.agencyId, req.params.id, req.body, req.user);
  res.status(200).json({ success: true, data: user });
});

const remove = catchAsync(async (req, res) => {
  await userService.deleteUser(req.agencyId, req.params.id, req.user);
  res.status(204).send();
});

module.exports = { create, list, getOne, update, remove };
