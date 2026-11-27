'use strict';
const fs = require('node:fs');
const path = require('node:path');
const tasksHandler = require('./tasks-handler');

function route(req, res) {
  switch (req.url) {
    case '/tasks':
      tasksHandler.handle(req, res);
      break;

    case '/tasks/delete':
      tasksHandler.handleDelete(req, res);
      break;

    case '/tasks/complete':
      tasksHandler.handleComplete(req, res);
      break;
    
    case '/style.css': {
      const css = fs.readFileSync(
        path.join(__dirname, '../style.css')
      );

      res.writeHead(200, {
        'Content-Type': 'text/css; charset=utf-8'
      });
      res.end(css);
      break;
    }

    default:
      res.writeHead(404);
      res.end('Not Found');
      break;
    
    
  }
}

module.exports = {
  route
};