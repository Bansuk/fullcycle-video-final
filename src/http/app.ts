import 'reflect-metadata';
import express, { Application, Request, Response } from 'express';
import cors from 'cors';
import jwt from 'jsonwebtoken';
import { CategoryInMemoryRepository } from '../category/infra/db/in-memory/category-in-memory.repository';
import { CastMemberInMemoryRepository } from '../cast-member/infra/db/in-memory/cast-member-in-memory.repository';
import { GenreInMemoryRepository } from '../genre/infra/db/in-memory/genre-in-memory.repository';
import { VideoInMemoryRepository } from '../video/infra/db/in-memory/video-in-memory.repository';
import { buildCategoryRouter } from './controllers/category.controller';
import { buildCastMemberRouter } from './controllers/cast-member.controller';
import { buildGenreRouter } from './controllers/genre.controller';
import { buildVideoRouter } from './controllers/video.controller';
import { JWT_SECRET } from './middlewares/auth.middleware';
import { IEventPublisher } from '../shared/domain/events/domain-event.interface';

const ADMIN_EMAIL = process.env.ADMIN_EMAIL ?? 'admin@fullcycle.com';
const ADMIN_PASSWORD = process.env.ADMIN_PASSWORD ?? 'admin123';

export function createApp(eventPublisher?: IEventPublisher): Application {
  const app = express();
  app.use(cors());
  app.use(express.json());

  const categoryRepo = new CategoryInMemoryRepository();
  const castMemberRepo = new CastMemberInMemoryRepository();
  const genreRepo = new GenreInMemoryRepository();
  const videoRepo = new VideoInMemoryRepository();

  app.post('/auth/login', (req: Request, res: Response) => {
    const { email, password } = req.body ?? {};
    if (email === ADMIN_EMAIL && password === ADMIN_PASSWORD) {
      const token = jwt.sign({ email }, JWT_SECRET, { expiresIn: '8h' });
      res.json({ token });
      return;
    }
    res.status(401).json({ message: 'Invalid credentials' });
  });

  app.use('/categories', buildCategoryRouter(categoryRepo));
  app.use('/cast-members', buildCastMemberRouter(castMemberRepo));
  app.use('/genres', buildGenreRouter(genreRepo, eventPublisher));
  app.use('/videos', buildVideoRouter(videoRepo, eventPublisher));

  app.get('/health', (_req: Request, res: Response) => {
    res.json({ status: 'ok' });
  });

  return app;
}
