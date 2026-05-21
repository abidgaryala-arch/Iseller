import { createFileRoute } from '@tanstack/react-router'
import PubgSensitivity from '../components/PubgSensitivity'

export const Route = createFileRoute('/')({
  component: PubgSensitivity,
})
