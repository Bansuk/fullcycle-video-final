import 'reflect-metadata';
import { Genre } from '../genre.entity';
import { EntityValidationError } from '../../../shared/domain/errors/validation.error';

describe('Genre Entity', () => {
  describe('create()', () => {
    it('should create a genre with required props', () => {
      const genre = Genre.create({ name: 'Action' });
      expect(genre.id).toBeDefined();
      expect(genre.name).toBe('Action');
      expect(genre.is_active).toBe(true);
      expect(genre.categories_id).toEqual(new Set());
      expect(genre.created_at).toBeInstanceOf(Date);
    });

    it('should create a genre with all props', () => {
      const categoriesId = new Set(['cat1', 'cat2']);
      const createdAt = new Date('2024-01-01');
      const genre = Genre.create({
        name: 'Drama',
        is_active: false,
        categories_id: categoriesId,
        created_at: createdAt,
      });

      expect(genre.name).toBe('Drama');
      expect(genre.is_active).toBe(false);
      expect(genre.categories_id).toEqual(categoriesId);
      expect(genre.created_at).toBe(createdAt);
    });

    it('should create a genre with a given id', () => {
      const id = 'c3d9b1a2-1234-4567-89ab-000000000001';
      const genre = Genre.create({ name: 'Comedy' }, id);
      expect(genre.id).toBe(id);
    });

    it('should throw EntityValidationError for empty name', () => {
      expect(() => Genre.create({ name: '' })).toThrow(EntityValidationError);
    });

    it('should throw EntityValidationError for whitespace-only name', () => {
      expect(() => Genre.create({ name: '   ' })).toThrow(EntityValidationError);
    });

    it('should throw EntityValidationError for name exceeding 255 chars', () => {
      expect(() => Genre.create({ name: 'a'.repeat(256) })).toThrow(EntityValidationError);
    });
  });

  describe('changeName()', () => {
    it('should change the name', () => {
      const genre = Genre.create({ name: 'Action' });
      genre.changeName('Horror');
      expect(genre.name).toBe('Horror');
    });

    it('should throw for invalid name on changeName', () => {
      const genre = Genre.create({ name: 'Action' });
      expect(() => genre.changeName('')).toThrow(EntityValidationError);
    });
  });

  describe('activate() / deactivate()', () => {
    it('should activate a deactivated genre', () => {
      const genre = Genre.create({ name: 'Action', is_active: false });
      genre.activate();
      expect(genre.is_active).toBe(true);
    });

    it('should deactivate an active genre', () => {
      const genre = Genre.create({ name: 'Action' });
      genre.deactivate();
      expect(genre.is_active).toBe(false);
    });
  });

  describe('categories management', () => {
    it('should add a category id', () => {
      const genre = Genre.create({ name: 'Action' });
      genre.addCategoryId('cat-1');
      expect(genre.categories_id.has('cat-1')).toBe(true);
    });

    it('should remove a category id', () => {
      const genre = Genre.create({ name: 'Action', categories_id: new Set(['cat-1', 'cat-2']) });
      genre.removeCategoryId('cat-1');
      expect(genre.categories_id.has('cat-1')).toBe(false);
      expect(genre.categories_id.has('cat-2')).toBe(true);
    });

    it('should sync categories ids', () => {
      const genre = Genre.create({ name: 'Action', categories_id: new Set(['cat-1', 'cat-2']) });
      genre.syncCategoriesId(['cat-3', 'cat-4']);
      expect(genre.categories_id).toEqual(new Set(['cat-3', 'cat-4']));
    });
  });
});
