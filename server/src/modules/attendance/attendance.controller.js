import * as attendanceService from './attendance.service.js';

export async function createSession(req, res, next) {
  try {
    const session = await attendanceService.createSession(req.body, req.user, req);
    res.status(201).json({ message: 'Session created', session });
  } catch (error) {
    next(error);
  }
}

export async function startSession(req, res, next) {
  try {
    const session = await attendanceService.startSession(req.params.id, req.user, req);
    res.json({ message: 'Session started', session });
  } catch (error) {
    next(error);
  }
}

export async function stopSession(req, res, next) {
  try {
    const session = await attendanceService.stopSession(req.params.id, req.user, req);
    res.json({ message: 'Session stopped', session });
  } catch (error) {
    next(error);
  }
}

export async function markAttendance(req, res, next) {
  try {
    const io = req.app.get('io');
    const record = await attendanceService.markAttendance(
      req.params.id,
      req.user.id,
      req.body.status || 'PRESENT',
      io
    );
    res.json({ message: 'Attendance marked', record });
  } catch (error) {
    next(error);
  }
}

export async function correctRecord(req, res, next) {
  try {
    const record = await attendanceService.correctRecord(req.params.id, req.body, req.user, req);
    res.json({ message: 'Record corrected', record });
  } catch (error) {
    next(error);
  }
}

export async function getSessionRecords(req, res, next) {
  try {
    const session = await attendanceService.getSessionRecords(req.params.id);
    res.json(session);
  } catch (error) {
    next(error);
  }
}

export async function getBatchSessions(req, res, next) {
  try {
    const sessions = await attendanceService.getBatchSessions(req.query.batchId, req.user);
    res.json(sessions);
  } catch (error) {
    next(error);
  }
}

export async function getStudentHistory(req, res, next) {
  try {
    const records = await attendanceService.getStudentHistory(req.user.id, req.query.batchId);
    res.json(records);
  } catch (error) {
    next(error);
  }
}

export async function exportCSV(req, res, next) {
  try {
    const { csv, filename } = await attendanceService.exportSessionCSV(req.params.id);
    res.setHeader('Content-Type', 'text/csv');
    res.setHeader('Content-Disposition', `attachment; filename="${filename}"`);
    res.send(csv);
  } catch (error) {
    next(error);
  }
}
