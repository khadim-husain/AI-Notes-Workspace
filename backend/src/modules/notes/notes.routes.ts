import { Router } from 'express';
import { NoteController } from './notes.controller';
import { authenticate } from '../../middleware/authenticate';
import { validate } from '../../middleware/validate';
import { 
  createNoteSchema, 
  updateNoteSchema, 
  noteIdSchema,
  shareNoteSchema 
} from './notes.validation';

const router = Router();
const controller = new NoteController();

/**
 * @swagger
 * /notes:
 *   get:
 *     summary: Get all notes for current user
 *     tags: [Notes]
 *     security:
 *       - BearerAuth: []
 */
router.get('/', authenticate, controller.getNotes);
router.get('/tags', authenticate, controller.getTags);

/**
 * @swagger
 * /notes:
 *   post:
 *     summary: Create a new note
 *     tags: [Notes]
 *     security:
 *       - BearerAuth: []
 */
router.post('/', authenticate, validate(createNoteSchema), controller.createNote);

/**
 * @swagger
 * /notes/{id}:
 *   get:
 *     summary: Get a note by ID
 *     tags: [Notes]
 *     security:
 *       - BearerAuth: []
 */
router.get('/:id', authenticate, validate(noteIdSchema, 'params'), controller.getNoteById);

/**
 * @swagger
 * /notes/{id}:
 *   patch:
 *     summary: Update a note
 *     tags: [Notes]
 *     security:
 *       - BearerAuth: []
 */
router.patch('/:id', authenticate, validate(noteIdSchema, 'params'), validate(updateNoteSchema), controller.updateNote);

/**
 * @swagger
 * /notes/{id}:
 *   delete:
 *     summary: Delete a note (soft delete)
 *     tags: [Notes]
 *     security:
 *       - BearerAuth: []
 */
router.delete('/:id', authenticate, validate(noteIdSchema, 'params'), controller.deleteNote);

router.post('/:id/archive', authenticate, validate(noteIdSchema, 'params'), controller.archiveNote);
router.post('/:id/restore', authenticate, validate(noteIdSchema, 'params'), controller.restoreNote);
router.post('/:id/duplicate', authenticate, validate(noteIdSchema, 'params'), controller.duplicateNote);
router.post('/:id/share', authenticate, validate(noteIdSchema, 'params'), validate(shareNoteSchema), controller.shareNote);

// Public route for shared notes
router.get('/public/:token', controller.getPublicNote);

export { router as noteRouter };
