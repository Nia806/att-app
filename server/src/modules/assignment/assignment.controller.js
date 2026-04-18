import * as assignmentService from './assignment.service.js';

export async function createAssignment(req, res, next) {
  try {
    const assignment = await assignmentService.createAssignment(req.body, req.user, req);
    res.status(201).json({ message: 'Assignment created', assignment });
  } catch (error) {
    next(error);
  }
}

export async function getAssignments(req, res, next) {
  try {
    const assignments = await assignmentService.getAssignments(req.user, req.query.batchId);
    res.json(assignments);
  } catch (error) {
    next(error);
  }
}

export async function getAssignmentById(req, res, next) {
  try {
    const assignment = await assignmentService.getAssignmentById(req.params.id);
    res.json(assignment);
  } catch (error) {
    next(error);
  }
}

export async function submitAssignment(req, res, next) {
  try {
    const submission = await assignmentService.submitAssignment(
      req.params.id,
      req.user.id,
      { textContent: req.body.textContent, file: req.file }
    );
    res.status(201).json({ message: 'Submission received', submission });
  } catch (error) {
    next(error);
  }
}

export async function getSubmissions(req, res, next) {
  try {
    const submissions = await assignmentService.getSubmissions(req.params.id, req.user);
    res.json(submissions);
  } catch (error) {
    next(error);
  }
}

export async function gradeSubmission(req, res, next) {
  try {
    const submission = await assignmentService.gradeSubmission(req.params.id, req.body, req.user, req);
    res.json({ message: 'Submission graded', submission });
  } catch (error) {
    next(error);
  }
}

export async function getMySubmission(req, res, next) {
  try {
    const submission = await assignmentService.getMySubmission(req.params.id, req.user.id);
    res.json(submission);
  } catch (error) {
    next(error);
  }
}
