import BriefPage from './BriefPage';
import SiteFrame from './SiteFrame';
import StartPage from './StartPage';
import { allTasks } from './taskList';

function App() {
  const id = new URLSearchParams(window.location.search).get('task');
  const task = allTasks.find((item) => item.id === id);

  return <SiteFrame>{task ? <BriefPage task={task} /> : <StartPage />}</SiteFrame>;
}

export default App;
