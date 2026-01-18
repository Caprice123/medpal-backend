/**
 * List all methods from flashcard services
 * Usage: node list-flashcard-service-methods.js
 */

import { CreateFlashcardDeckService } from './services/flashcard/admin/createFlashcardDeckService.js'
import { UpdateFlashcardDeckService } from './services/flashcard/admin/updateFlashcardDeckService.js'
import { GetFlashcardDeckDetailService } from './services/flashcard/admin/getFlashcardDeckDetailService.js'
import { GetFlashcardDecksService } from './services/flashcard/getFlashcardDecksService.js'
import { GenerateFlashcardService } from './services/flashcard/admin/generateFlashcardService.js'
import { GenerateFlashcardFromTextService } from './services/flashcard/admin/generateFlashcardFromTextService.js'
import { GenerateFlashcardFromPDFService } from './services/flashcard/admin/generateFlashcardFromPDFService.js'
import { printServiceMethods } from './utils/listServiceMethods.js'

console.log('\n🎯 Flashcard Services - Method Analysis\n')

const services = [
  CreateFlashcardDeckService,
  UpdateFlashcardDeckService,
  GetFlashcardDeckDetailService,
  GetFlashcardDecksService,
  GenerateFlashcardService,
  GenerateFlashcardFromTextService,
  GenerateFlashcardFromPDFService
]

services.forEach(service => {
  printServiceMethods(service)
})

console.log('\n✨ Analysis complete!\n')
