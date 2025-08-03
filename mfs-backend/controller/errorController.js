import fs from 'fs';
import path from 'path';

// Error logging controller
export const logError = async (req, res) => {
  try {
    const { type, message, stack, componentStack, url, userAgent, timestamp } = req.body;
    
    // Create error log entry
    const errorLog = {
      type: type || 'unknown',
      message: message || 'No message provided',
      stack: stack || null,
      componentStack: componentStack || null,
      url: url || 'Unknown URL',
      userAgent: userAgent || 'Unknown User Agent',
      timestamp: timestamp || new Date().toISOString(),
      ip: req.ip || req.connection.remoteAddress,
      userId: req.user?.id || 'anonymous',
    };

    // Log to console for immediate visibility
    console.error('🚨 Frontend Error Logged:', {
      type: errorLog.type,
      message: errorLog.message,
      url: errorLog.url,
      timestamp: errorLog.timestamp,
      userId: errorLog.userId,
    });

    // Log detailed error to file
    const logDir = path.join(process.cwd(), 'logs');
    if (!fs.existsSync(logDir)) {
      fs.mkdirSync(logDir, { recursive: true });
    }

    const logFile = path.join(logDir, `frontend-errors-${new Date().toISOString().split('T')[0]}.log`);
    const logEntry = JSON.stringify(errorLog, null, 2) + '\n---\n';
    
    fs.appendFileSync(logFile, logEntry);

    res.status(200).json({ 
      message: 'Error logged successfully',
      logged: true 
    });
  } catch (error) {
    console.error('Failed to log error:', error);
    res.status(500).json({ 
      message: 'Failed to log error',
      logged: false 
    });
  }
};

// Get error logs (admin only)
export const getErrorLogs = async (req, res) => {
  try {
    const logDir = path.join(process.cwd(), 'logs');
    const today = new Date().toISOString().split('T')[0];
    const logFile = path.join(logDir, `frontend-errors-${today}.log`);

    if (!fs.existsSync(logFile)) {
      return res.status(200).json({ logs: [] });
    }

    const logContent = fs.readFileSync(logFile, 'utf8');
    const logEntries = logContent.split('---\n').filter(entry => entry.trim());
    
    const logs = logEntries.map(entry => {
      try {
        return JSON.parse(entry);
      } catch (e) {
        return { raw: entry };
      }
    });

    res.status(200).json({ logs });
  } catch (error) {
    console.error('Failed to get error logs:', error);
    res.status(500).json({ 
      message: 'Failed to retrieve error logs',
      error: process.env.NODE_ENV === 'development' ? error.message : undefined
    });
  }
}; 