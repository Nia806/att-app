import * as examService from './exam.service.js';

export async function createExam(req, res, next) {
  try {
    const exam = await examService.createExam(req.body, req.user, req);
    res.status(201).json({ message: 'Exam created', exam });
  } catch (error) {
    next(error);
  }
}

export async function getExams(req, res, next) {
  try {
    const exams = await examService.getExams(req.user, req.query.batchId);
    res.json(exams);
  } catch (error) {
    next(error);
  }
}

export async function bulkEnterMarks(req, res, next) {
  try {
    const results = await examService.bulkEnterMarks(req.params.id, req.body.marks, req.user, req);
    res.json({ message: 'Marks entered', results });
  } catch (error) {
    next(error);
  }
}

export async function publishMarks(req, res, next) {
  try {
    const exam = await examService.publishMarks(req.params.id, req.user, req);
    res.json({ message: 'Marks published', exam });
  } catch (error) {
    next(error);
  }
}

export async function reopenExam(req, res, next) {
  try {
    const exam = await examService.reopenExam(req.params.id, req.user, req);
    res.json({ message: 'Exam reopened for editing', exam });
  } catch (error) {
    next(error);
  }
}

export async function getExamMarks(req, res, next) {
  try {
    const result = await examService.getExamMarks(req.params.id, req.user);
    res.json(result);
  } catch (error) {
    next(error);
  }
}

export async function getMyMarks(req, res, next) {
  try {
    const result = await examService.getMyMarks(req.params.id, req.user.id);
    res.json(result);
  } catch (error) {
    next(error);
  }
}
