import * as batchService from './batch.service.js';

export async function createBatch(req, res, next) {
  try {
    const batch = await batchService.createBatch(req.body, req.user, req);
    res.status(201).json({ message: 'Batch created', batch });
  } catch (error) {
    next(error);
  }
}

export async function getBatches(req, res, next) {
  try {
    const batches = await batchService.getBatches(req.user);
    res.json(batches);
  } catch (error) {
    next(error);
  }
}

export async function getBatchById(req, res, next) {
  try {
    const batch = await batchService.getBatchById(req.params.id);
    res.json(batch);
  } catch (error) {
    next(error);
  }
}

export async function enrollStudents(req, res, next) {
  try {
    if (!req.file) {
      return res.status(400).json({ message: 'Excel file is required' });
    }
    const result = await batchService.enrollFromExcel(req.params.id, req.file.path, req.user, req);
    res.json({ message: 'Enrollment processed', ...result });
  } catch (error) {
    next(error);
  }
}

export async function getBatchStudents(req, res, next) {
  try {
    const students = await batchService.getBatchStudents(req.params.id);
    res.json(students);
  } catch (error) {
    next(error);
  }
}
