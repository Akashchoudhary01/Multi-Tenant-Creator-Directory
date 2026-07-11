const catchAsync = require('../utils/catchAsync');
const creatorService = require('../services/creator.service');

const create = catchAsync(async (req, res) => {
  const creator = await creatorService.createCreator(req.agencyId, req.user._id, req.body);
  res.status(201).json({ success: true, data: creator });
});

const list = catchAsync(async (req, res) => {
  const { items, meta } = await creatorService.listCreators(req.agencyId, req.query);
  res.status(200).json({ success: true, data: items, meta });
});

const getOne = catchAsync(async (req, res) => {
  const creator = await creatorService.getCreator(req.agencyId, req.params.id);
  res.status(200).json({ success: true, data: creator });
});

const update = catchAsync(async (req, res) => {
  const creator = await creatorService.updateCreator(req.agencyId, req.params.id, req.body);
  res.status(200).json({ success: true, data: creator });
});

const remove = catchAsync(async (req, res) => {
  await creatorService.unlinkCreator(req.agencyId, req.params.id);
  res.status(204).send();
});

const link = catchAsync(async (req, res) => {
  const creator = await creatorService.linkExistingCreator(req.agencyId, req.user._id, req.params.id, req.body.notes);
  res.status(201).json({ success: true, data: creator });
});

module.exports = { create, list, getOne, update, remove, link };
