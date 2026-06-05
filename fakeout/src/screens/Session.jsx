import { getSession } from '../session'
import MissionBoard from './MissionBoard'
import TeacherDashboard from './TeacherDashboard'

export default function Session() {
  const { role = 'Student' } = getSession()
  return role === 'Teacher' ? <TeacherDashboard /> : <MissionBoard />
}
