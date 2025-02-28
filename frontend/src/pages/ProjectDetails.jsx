import { useParams, useLocation } from "react-router-dom";
import '../static/ProjectDetails.css'

function ProjectDetails({isSidebarOpen={isSidebarOpen}}) {
    const { id } = useParams();
    const location = useLocation(); //Get project data from Link

    console.log(location);

    const projectName = location.state?.name || "Unknown Project" 

    
    return(
        <div className={`projectDetails-container ${isSidebarOpen ? 'sidebar-open' : 'sidebar-closed'}`}>
           <div className="container">
                <div className="projectDetails-bg">
                    <div style={{ padding: "20px", color: "white" }}>
                        <h1>{projectName}</h1>
                        <p>Project ID: {id}</p>
                        <p>Hello from ProjectDetails page 💀</p>
                    </div>
                </div>
           </div>
            
        </div>
        
    )
}

export default ProjectDetails;