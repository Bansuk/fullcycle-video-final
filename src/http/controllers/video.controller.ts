import { Router, Request, Response } from 'express';
import { CreateVideoUseCase } from '../../video/application/use-cases/create-video/create-video.use-case';
import { UpdateVideoUseCase } from '../../video/application/use-cases/update-video/update-video.use-case';
import { DeleteVideoUseCase } from '../../video/application/use-cases/delete-video/delete-video.use-case';
import { GetVideoUseCase } from '../../video/application/use-cases/get-video/get-video.use-case';
import { SearchVideosUseCase } from '../../video/application/use-cases/search-videos/search-videos.use-case';
import { IVideoRepository } from '../../video/domain/video.repository';
import { authMiddleware } from '../middlewares/auth.middleware';
import { IEventPublisher } from '../../shared/domain/events/domain-event.interface';

export function buildVideoRouter(repo: IVideoRepository, eventPublisher?: IEventPublisher): Router {
  const router = Router();

  const createUseCase = new CreateVideoUseCase(repo);
  const updateUseCase = new UpdateVideoUseCase(repo);
  const deleteUseCase = new DeleteVideoUseCase(repo);
  const getUseCase = new GetVideoUseCase(repo);
  const searchUseCase = new SearchVideosUseCase(repo);

  router.use(authMiddleware);

  router.get('/', async (req: Request, res: Response) => {
    try {
      const filter: any = {};
      if (req.query.title) filter.title = req.query.title as string;
      if (req.query.categories_id) {
        filter.categories_id = Array.isArray(req.query.categories_id)
          ? req.query.categories_id
          : [req.query.categories_id as string];
      }
      if (req.query.genres_id) {
        filter.genres_id = Array.isArray(req.query.genres_id)
          ? req.query.genres_id
          : [req.query.genres_id as string];
      }
      if (req.query.cast_members_id) {
        filter.cast_members_id = Array.isArray(req.query.cast_members_id)
          ? req.query.cast_members_id
          : [req.query.cast_members_id as string];
      }
      const output = await searchUseCase.execute({
        page: req.query.page ? Number(req.query.page) : undefined,
        per_page: req.query.per_page ? Number(req.query.per_page) : undefined,
        sort: req.query.sort as string | undefined,
        sort_dir: req.query.sort_dir as 'asc' | 'desc' | undefined,
        filter: Object.keys(filter).length ? filter : undefined,
      });
      res.json(output);
    } catch (err: any) {
      res.status(500).json({ message: err.message });
    }
  });

  router.get('/:id', async (req: Request, res: Response) => {
    try {
      const output = await getUseCase.execute({ id: req.params.id });
      res.json(output);
    } catch (err: any) {
      res.status(404).json({ message: err.message });
    }
  });

  router.post('/', async (req: Request, res: Response) => {
    try {
      const output = await createUseCase.execute(req.body);
      await eventPublisher?.publish({
        eventName: 'video.created',
        payload: { id: output.id, title: output.title },
        occurredAt: new Date(),
      });
      res.status(201).json(output);
    } catch (err: any) {
      res.status(422).json({ message: err.message });
    }
  });

  router.put('/:id', async (req: Request, res: Response) => {
    try {
      const output = await updateUseCase.execute({ ...req.body, id: req.params.id });
      await eventPublisher?.publish({
        eventName: 'video.updated',
        payload: { id: output.id, title: output.title },
        occurredAt: new Date(),
      });
      res.json(output);
    } catch (err: any) {
      res.status(422).json({ message: err.message });
    }
  });

  router.delete('/:id', async (req: Request, res: Response) => {
    try {
      await deleteUseCase.execute({ id: req.params.id });
      await eventPublisher?.publish({
        eventName: 'video.deleted',
        payload: { id: req.params.id },
        occurredAt: new Date(),
      });
      res.status(204).send();
    } catch (err: any) {
      res.status(404).json({ message: err.message });
    }
  });

  return router;
}
