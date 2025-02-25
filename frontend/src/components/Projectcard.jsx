// import '../assets/Card.css';
import '../static/Projectcard.css';

const Projectcard = () => {
  const projects = ["t", "Greeting", "sdsdsd", "sdsd"];

  return (
    <div className="project-card">
      <div className="project-header">
        <p>Projects</p>
      </div>

      <div className="create-project">
        <button className="create-button">+ Create project</button>
      </div>

      <div className="project-list">
        {projects.map((project, idx) => (
          <div key={idx} className="project-item">
            <div className="project-icon">📄</div> {/* Replace with desired icon */}
            <span className="project-name">{project}</span>
          </div>
        ))}
      </div>
    </div>
  );
};

export default Projectcard;

