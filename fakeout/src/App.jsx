import { Routes, Route, useLocation } from 'react-router-dom'
import { AnimatePresence } from 'framer-motion'
import { TransitionProvider } from './transition'
import Landing from './screens/Landing'
import Student from './screens/Student'
import Teacher from './screens/Teacher'
import Waiting from './screens/Waiting'
import Session from './screens/Session'

export default function App() {
  const location = useLocation()
  return (
    <TransitionProvider>
      <AnimatePresence mode="wait">
        <Routes location={location} key={location.pathname}>
          <Route path="/" element={<Landing />} />
          <Route path="/student" element={<Student />} />
          <Route path="/teacher" element={<Teacher />} />
          <Route path="/waiting" element={<Waiting />} />
          <Route path="/session" element={<Session />} />
        </Routes>
      </AnimatePresence>
    </TransitionProvider>
  )
}
