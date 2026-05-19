import { Router, Request, Response } from 'express';
import { CreateCategoryUseCase } from '../../category/application/use-cases/create-category/create-category.use-case';
import { UpdateCategoryUseCase } from '../../category/application/use-cases/update-category/update-category.use-case';
import { DeleteCategoryUseCase } from '../../category/application/use-cases/delete-category/delete-category.use-case';
import { GetCategoryUseCase } from '../../category/application/use-cases/get-category/get-category.use-case';
import { SearchCategoriesUseCase } from '../../category/application/use-cases/search-categories/search-categories.use-case';
import { ICategoryRepository } from '../../category/domain/category.repository';
import { authMiddleware } from '../middlewares/auth.middleware';

export function buildCategoryRouter(repo: ICategoryRepository): Router {
  const router = Router();

  const createUseCase = new CreateCategoryUseCase(repo);
  const updateUseCase = new UpdateCategoryUseCase(repo);
  const deleteUseCase = new DeleteCategoryUseCase(repo);
  const getUseCase = new GetCategoryUseCase(repo);
  const searchUseCase = new SearchCategoriesUseCase(repo);

  router.use(authMiddleware);

  router.get('/', async (req: Request, res: Response) => {
    try {
      const output = await searchUseCase.execute({
        page: req.query.page ? Number(req.query.page) : undefined,
        per_page: req.query.per_page ? Number(req.query.per_page) : undefined,
        sort: req.query.sort as string | undefined,
        sort_dir: req.query.sort_dir as 'asc' | 'desc' | undefined,
        filter: req.query.filter as string | undefined,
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
      res.status(201).json(output);
    } catch (err: any) {
      res.status(422).json({ message: err.message });
    }
  });

  router.put('/:id', async (req: Request, res: Response) => {
    try {
      const output = await updateUseCase.execute({ ...req.body, id: req.params.id });
      res.json(output);
    } catch (err: any) {
      res.status(422).json({ message: err.message });
    }
  });

  router.delete('/:id', async (req: Request, res: Response) => {
    try {
      await deleteUseCase.execute({ id: req.params.id });
      res.status(204).send();
    } catch (err: any) {
      res.status(404).json({ message: err.message });
    }
  });

  return router;
}
