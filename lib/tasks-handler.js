'use strict';
const pug = require('pug');
const { PrismaClient } = require('@prisma/client');
const prisma = new PrismaClient({ log: ['query'] });
const { calculateRemainingDays } = require('./date-utils');
const { getDeadlineText, getDeadlineClass } = require('./task-display');

async function handle(req, res) {
  switch (req.method) {
    case 'GET':
    // 完了済みのタスクを削除
    await prisma.task.deleteMany({
      where: {
        completed: true
      }
    });

    // 未完了のタスクを取得
    const tasks = await prisma.task.findMany({
      where: {
        completed: false
      },
      orderBy: [
        { deadline: 'asc' },
        { createdAt: 'asc' }
      ]
    });

    // 残り日数を追加
    const tasksRemainingDays = tasks.map((task) => {
      return {
        ...task,
        remainingDays: calculateRemainingDays(task.deadline)
      };
    });

    // 表示用の文字列を追加
    const tasksForDisplay = tasksRemainingDays.map((task) => {
      return {
        ...task,
        deadlineText: getDeadlineText(task.remainingDays),
        deadlineClass: getDeadlineClass(task.remainingDays)
      };
    });

    res.writeHead(200, {
      'Content-Type': 'text/html; charset=utf-8'
    });

    res.end(pug.renderFile('./views/tasks.pug', {
      tasks: tasksForDisplay
    }));
    break;

    case 'POST':
      let body = '';
      req.on('data', (chunk) => {
        body += chunk;
      }).on('end', async () => {
        const params = new URLSearchParams(body);
        const id = params.get('id');
        const title = params.get('title');
        const description = params.get('description');
        const deadline = params.get('deadline');

        console.info(`タスク名: ${title}`);
        console.info(`説明: ${description}`);
        console.info(`期限: ${deadline}`);

        if (id) {
          // 既存タスクを更新
          await prisma.task.update({
            where: {
              id: Number(id)
            },
            data: {
              title,
              description,
              deadline: new Date(deadline)
            }
          });
        } else {
          // 新しいタスクを登録
          await prisma.task.create({
            data: {
              title,
              description,
              deadline: new Date(deadline)
            }
          });
        }

        handleRedirectPosts(req, res);
      });
      break;
  }
}

function handleDelete(req, res) {
  console.info('handleDelete 実行');
  switch (req.method) {
    case 'POST':
      let body = '';

      req.on('data', (chunk) => {
        body += chunk;
      }).on('end', async () => {
        const params = new URLSearchParams(body);
        const id = parseInt(params.get('id'));
        console.info(`削除対象ID: ${id}`);

        const task = await prisma.task.findUnique({
          where: {
            id
          }
        });

        if (!task) {
          res.writeHead(400);
          res.end('Bad Request');
          return;
        }

        await prisma.task.delete({
          where: {
            id
          }
        });

        handleRedirectPosts(req, res);
      });
      break;

    default:
      res.writeHead(400);
      res.end('Bad Request');
      break;
  }
}

async function handleComplete(req, res) {
  if (req.method !== 'POST') {
    res.writeHead(400);
    res.end('Bad Request');
    return;
  }

  let body = '';

  req.on('data', (chunk) => {
    body += chunk;
  }).on('end', async () => {
    const params = new URLSearchParams(body);
    const id = Number(params.get('id'));
    const completed = params.get('completed') === 'true';
    console.log(`タスクID: ${id}`);
    console.log(`完了状態: ${completed}`);

    await prisma.task.update({
      where: {
        id
      },
      data: {
        completed
      }
    });

    res.writeHead(200);
    res.end('OK');
  });
}

function handleRedirectPosts(req, res) {
  res.writeHead(303, {
    'Location': '/tasks'
  });
  res.end();
}

module.exports = {
  handle,
  handleDelete,
  handleComplete,
};