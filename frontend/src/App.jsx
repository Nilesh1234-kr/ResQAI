import { Routes, Route } from 'react-router-dom';
import Layout from './components/Layout';
import Home from './pages/Home';
import ChatAssistant from './pages/ChatAssistant';
import Dashboards from './pages/Dashboards';
import MissingPersons from './pages/MissingPersons';
import SheltersRoads from './pages/SheltersRoads';
import SupplyMatchingHub from './pages/SupplyMatchingHub';
import SafetyRegistry from './pages/SafetyRegistry';
import VolunteeringTasks from './pages/VolunteeringTasks';
import './App.css';

function App() {
  return (
    <Routes>
      <Route path="/" element={<Layout />}>
        <Route index element={<Home />} />
        <Route path="chat" element={<ChatAssistant />} />
        <Route path="dashboards" element={<Dashboards />} />
        <Route path="missing-persons" element={<MissingPersons />} />
        <Route path="shelters-roads" element={<SheltersRoads />} />
        <Route path="supply-hub" element={<SupplyMatchingHub />} />
        <Route path="safety-registry" element={<SafetyRegistry />} />
        <Route path="volunteering" element={<VolunteeringTasks />} />
      </Route>
    </Routes>
  );
}

export default App;

