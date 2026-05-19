import 'reflect-metadata';
import { Video, Rating } from '../video.entity';
import { EntityValidationError } from '../../../shared/domain/errors/validation.error';

describe('Video Entity', () => {
  describe('create()', () => {
    it('should create a video with required props only', () => {
      const video = Video.create({ title: 'My Video' });
      expect(video.id).toBeDefined();
      expect(video.title).toBe('My Video');
      expect(video.description).toBeNull();
      expect(video.year_launched).toBeNull();
      expect(video.duration).toBeNull();
      expect(video.rating).toBeNull();
      expect(video.is_opened).toBe(false);
      expect(video.is_published).toBe(false);
      expect(video.categories_id).toEqual(new Set());
      expect(video.genres_id).toEqual(new Set());
      expect(video.cast_members_id).toEqual(new Set());
      expect(video.created_at).toBeInstanceOf(Date);
    });

    it('should create a video with all props', () => {
      const video = Video.create({
        title: 'Full Video',
        description: 'A description',
        year_launched: 2023,
        duration: 120,
        rating: Rating.R14,
        is_opened: true,
        is_published: true,
        categories_id: new Set(['cat-1']),
        genres_id: new Set(['gen-1']),
        cast_members_id: new Set(['cast-1']),
      });

      expect(video.title).toBe('Full Video');
      expect(video.description).toBe('A description');
      expect(video.year_launched).toBe(2023);
      expect(video.duration).toBe(120);
      expect(video.rating).toBe(Rating.R14);
      expect(video.is_opened).toBe(true);
      expect(video.is_published).toBe(true);
      expect(video.categories_id.has('cat-1')).toBe(true);
      expect(video.genres_id.has('gen-1')).toBe(true);
      expect(video.cast_members_id.has('cast-1')).toBe(true);
    });

    it('should create with given id', () => {
      const id = 'c3d9b1a2-1234-4567-89ab-000000000001';
      const video = Video.create({ title: 'Test' }, id);
      expect(video.id).toBe(id);
    });

    it('should throw for empty title', () => {
      expect(() => Video.create({ title: '' })).toThrow(EntityValidationError);
    });

    it('should throw for whitespace-only title', () => {
      expect(() => Video.create({ title: '   ' })).toThrow(EntityValidationError);
    });

    it('should throw for title exceeding 255 chars', () => {
      expect(() => Video.create({ title: 'a'.repeat(256) })).toThrow(EntityValidationError);
    });

    it('should throw for invalid rating', () => {
      expect(() => Video.create({ title: 'Test', rating: 'INVALID' as Rating })).toThrow(EntityValidationError);
    });
  });

  describe('changeTitle()', () => {
    it('should change the title', () => {
      const video = Video.create({ title: 'Old Title' });
      video.changeTitle('New Title');
      expect(video.title).toBe('New Title');
    });

    it('should throw for empty title', () => {
      const video = Video.create({ title: 'Old Title' });
      expect(() => video.changeTitle('')).toThrow(EntityValidationError);
    });
  });

  describe('field mutators', () => {
    it('should change description', () => {
      const video = Video.create({ title: 'Test' });
      video.changeDescription('New description');
      expect(video.description).toBe('New description');
    });

    it('should change year_launched', () => {
      const video = Video.create({ title: 'Test' });
      video.changeYearLaunched(2020);
      expect(video.year_launched).toBe(2020);
    });

    it('should change duration', () => {
      const video = Video.create({ title: 'Test' });
      video.changeDuration(90);
      expect(video.duration).toBe(90);
    });

    it('should change rating', () => {
      const video = Video.create({ title: 'Test' });
      video.changeRating(Rating.R18);
      expect(video.rating).toBe(Rating.R18);
    });

    it('should mark as opened and closed', () => {
      const video = Video.create({ title: 'Test' });
      video.markAsOpened();
      expect(video.is_opened).toBe(true);
      video.markAsClosed();
      expect(video.is_opened).toBe(false);
    });

    it('should publish and unpublish', () => {
      const video = Video.create({ title: 'Test' });
      video.publish();
      expect(video.is_published).toBe(true);
      video.unpublish();
      expect(video.is_published).toBe(false);
    });
  });

  describe('relationship sync', () => {
    it('should sync categories_id', () => {
      const video = Video.create({ title: 'Test', categories_id: new Set(['cat-1']) });
      video.syncCategoriesId(['cat-2', 'cat-3']);
      expect(video.categories_id).toEqual(new Set(['cat-2', 'cat-3']));
    });

    it('should sync genres_id', () => {
      const video = Video.create({ title: 'Test', genres_id: new Set(['gen-1']) });
      video.syncGenresId(['gen-2']);
      expect(video.genres_id).toEqual(new Set(['gen-2']));
    });

    it('should sync cast_members_id', () => {
      const video = Video.create({ title: 'Test', cast_members_id: new Set(['cast-1']) });
      video.syncCastMembersId(['cast-2', 'cast-3']);
      expect(video.cast_members_id).toEqual(new Set(['cast-2', 'cast-3']));
    });
  });
});
