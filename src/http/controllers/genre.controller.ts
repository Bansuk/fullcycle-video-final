import { Router, Request, Response } from 'express';
import { CreateGenreUseCase } from '../../genre/application/use-cases/create-genre/create-genre.use-case';
import { UpdateGenreUseCase } from '../../genre/application/use-cases/update-genre/update-genre.use-case';
import { DeleteGenreUseCase } from '../../genre/application/use-cases/delete-genre/delete-genre.use-case';
import { GetGenreUseCase } from '../../genre/application/use-cases/get-genre/get-genre.use-case';
import { SearchGenresUseCase } from '../../genre/application/use-cases/search-genres/search-genres.use-case';
import { IGenreRepository } from '../../genre/domain/genre.repository';
import { authMiddleware } from '../middlewares/auth.middleware';
import { IEventPublisher } from '../../shared/domain/events/domain-event.interface';

export function buildGenreRouter(repo: IGenreRepository, eventPublisher?: IEventPublisher): Router {
  const router = Router();

  const createUseCase = new CreateGenreUseCase(repo);
  const updateUseCase = new UpdateGenreUseCase(repo);
  const deleteUseCase = new DeleteGenreUseCase(repo);
  const getUseCase = new GetGenreUseCase(repo);
  const searchUseCase = new SearchGenresUseCase(repo);

  router.use(authMiddleware);

  router.get('/', async (req: Request, res: Response) => {
    try {
      const filter: any = {};
      if (req.query.name) filter.name = req.query.name as string;
      if (req.query.is_active !== undefined) filter.is_active = req.query.is_active === 'true';
      if (req.query.categories_id) {
        filter.categories_id = Array.isArray(req.query.categories_id)
          ? req.query.categories_id
          : [req.query.categories_id as string];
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
        eventName: 'genre.created',
        payload: { id: output.id, name: output.name },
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
        eventName: 'genre.updated',
        payload: { id: output.id, name: output.name },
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
        eventName: 'genre.deleted',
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
