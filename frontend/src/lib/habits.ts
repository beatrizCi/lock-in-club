import type { TFunction } from 'i18next'
import type { Habit } from '../api/types'

export const habitLabel = (t: TFunction, habit: Habit): string =>
  'preset' in habit ? t(`habits.${habit.preset}`) : habit.label
