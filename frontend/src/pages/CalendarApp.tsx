import React from "react";
import { viewMonthGrid } from "@schedule-x/calendar";
import { useCalendarApp, ScheduleXCalendar } from "@schedule-x/react";
import { createEventModalPlugin } from "@schedule-x/event-modal";
import {
  createViewMonthAgenda,
  createViewMonthGrid,
} from "@schedule-x/calendar";
import { createEventsServicePlugin } from "@schedule-x/events-service";

import "@schedule-x/theme-default/dist/index.css";
import "../static/CalendarApp.css";
// import "./CalendarApp.css"; // Import the CSS file

// Define TypeScript interfaces
interface Project {
  id: number;
  name: string;
  status: string;
  description: string;
  due_date: string;
  created_at: string;
  completed_at?: string | null;
}

interface Task {
  id: number;
  name: string;
  description: string;
  status: string;
  due_date: string;
  created_at: string;
  completed_at?: string | null;
}

interface CalendarEvent {
  id: string;
  title: string;
  start: string;
  end: string;
}

const CalendarApp: React.FC<{ isSidebarOpen: boolean }> = ({
  isSidebarOpen,
}) => {
  const eventsService = React.useState(() => createEventsServicePlugin())[0];
  const eventModal = createEventModalPlugin();

  const calendar = useCalendarApp({
    views: [createViewMonthGrid(), createViewMonthAgenda()],
    defaultView: viewMonthGrid.name,
    plugins: [eventsService, eventModal],
  });

  React.useEffect(() => {
    const fetchEvents = async () => {
      try {
        const resTask = await fetch("http://localhost:3000/api/tasks/user", {
          method: "GET",
          credentials: "include",
        });

        const resProject = await fetch(
          "http://localhost:3000/api/projects/user",
          {
            method: "GET",
            credentials: "include",
          },
        );

        const dataTask = (await resTask.json()).results as Task[];
        const dataProject = (await resProject.json()).results as Project[];

        const tasks: CalendarEvent[] = dataTask.map((task) => ({
          id: `task-${task.id}`,
          title: `📝 Task: ${task.name}`,
          start: task.due_date,
          end: task.due_date || task.created_at,
        }));

        const projects: CalendarEvent[] = dataProject.map((project) => ({
          id: `project-${project.id}`,
          title: `📂 Project: ${project.name}`,
          start: project.due_date,
          end: project.due_date || project.created_at,
        }));

        calendar.events.set([...projects, ...tasks]);
      } catch (error) {
        console.error("Error fetching events:", error);
      }
    };

    fetchEvents();
  }, []);

  return (
    <div
      className={`calendar-page ${isSidebarOpen ? "sidebar-open" : "sidebar-closed"}`}
    >
      <div className="container">
        <div className="adjust">
          <h1>Calendar Page</h1>
        </div>
        <div className="calendar-container">
          <ScheduleXCalendar calendarApp={calendar} />
        </div>
      </div>
    </div>
  );
};

export default CalendarApp;
