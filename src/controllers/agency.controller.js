const catchAsync = require('../utils/catchAsync');
const agencyService = require('../services/agency.service');

const register = catchAsync(async (req, res) => {
  const { agency, owner } = await agencyService.registerAgency(req.body);
  res.status(201).json({
    success: true,
    data: {
      agency,
      owner,
      message: "Save the owner's id and send it as the X-User-Id header on all subsequent requests.",
    },
  });
});

const getMe = catchAsync(async (req, res) => {
  const agency = await agencyService.getAgency(req.agencyId);
  res.status(200).json({ success: true, data: agency });
});

const updateMe = catchAsync(async (req, res) => {
  const agency = await agencyService.updateAgency(req.agencyId, req.body);
  res.status(200).json({ success: true, data: agency });
});

const deleteMe = catchAsync(async (req, res) => {
  await agencyService.deleteAgency(req.agencyId);
  res.status(204).send();
});

module.exports = { register, getMe, updateMe, deleteMe };
