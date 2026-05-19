import { Router, Request, Response } from 'express';
import { CreateCastMemberUseCase } from '../../cast-member/application/use-cases/create-cast-member/create-cast-member.use-case';
import { UpdateCastMemberUseCase } from '../../cast-member/application/use-cases/update-cast-member/update-cast-member.use-case';
import { DeleteCastMemberUseCase } from '../../cast-member/application/use-cases/delete-cast-member/delete-cast-member.use-case';
import { GetCastMemberUseCase } from '../../cast-member/application/use-cases/get-cast-member/get-cast-member.use-case';
import { SearchCastMembersUseCase } from '../../cast-member/application/use-cases/search-cast-members/search-cast-members.use-case';
import { ICastMemberRepository } from '../../cast-member/domain/cast-member.repository';
import { authMiddleware } from '../middlewares/auth.middleware';

export function buildCastMemberRouter(repo: ICastMemberRepository): Router {
  const router = Router();

  const createUseCase = new CreateCastMemberUseCase(repo);
  const updateUseCase = new UpdateCastMemberUseCase(repo);
  const deleteUseCase = new DeleteCastMemberUseCase(repo);
  const getUseCase = new GetCastMemberUseCase(repo);
  const searchUseCase = new SearchCastMembersUseCase(repo);

  router.use(authMiddleware);

  router.get('/', async (req: Request, res: Response) => {
    try {
      const filter: any = {};
      if (req.query.name) filter.name = req.query.name as string;
      if (req.query.type) filter.type = Number(req.query.type);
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
