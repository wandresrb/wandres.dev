import { combineSlices } from '@reduxjs/toolkit'
import { sesionSlice } from '../features/sesion/sesionSlice'

// las ramas diferidas se declaran, no se importan
export const rootReducer = combineSlices(sesionSlice).withLazyLoadedSlices()

// dentro del modulo diferido, al cargarse
const adminInyectado = rootReducer.inject(adminSlice)
export const { selectPendientes } = adminInyectado.selectors
