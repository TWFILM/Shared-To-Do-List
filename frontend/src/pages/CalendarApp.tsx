import React, { useEffect, useState } from "react";
import { viewMonthGrid } from "@schedule-x/calendar";
import { useCalendarApp, ScheduleXCalendar } from "@schedule-x/react";
import { createEventModalPlugin } from "@schedule-x/event-modal";
import {
  createViewDay,
  createViewMonthAgenda,
  createViewMonthGrid,
  createViewWeek,
} from "@schedule-x/calendar";
import { createEventsServicePlugin } from "@schedule-x/events-service";

import "@schedule-x/theme-default/dist/index.css";

// Define TypeScript interfaces for your existing models
interface Todo {
  id: number;
  name: string;
  status: string;
  description: string;
  created_at: string;
  updated_at?: string | null;
}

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

// Define the structure expected by the calendar
interface CalendarEvent {
  id: string;
  title: string;
  start: string;
  end: string;
}

const CalendarApp: React.FC = (isSidebarOpen) => {
  const eventsService = useState(() => createEventsServicePlugin())[0];
  const eventModal = createEventModalPlugin();

  const calendar = useCalendarApp({
    views: [
      // createViewDay(),
      // createViewWeek(),
      createViewMonthGrid(),
      createViewMonthAgenda(),
    ],

    defaultView: viewMonthGrid.name,
    plugins: [eventsService, eventModal],
  });
  console.log(calendar.events.getAll());

  useEffect(() => {
    const fetchEvents = async () => {
      try {
        // const resTodo = await fetch("http://localhost:3000/api/tasks/user", {
        //   method: "GET",
        //   credentials: "include",
        // });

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

        // const dataTodo = (await resTodo.json()).results as Todo[];
        const dataTask = (await resTask.json()).results as Task[];
        const dataProject = (await resProject.json()).results as Project[];

        // console.log("Mapped Events:", [dataTodo, dataTask, dataProject]); // Log events before setting state
        // Convert database models into calendar-compatible events
        // const todos: CalendarEvent[] = dataTodo.map((todo) => ({
        //   id: `todo-${todo.id}`,
        //   title: `📌 Todo: ${todo.name}`,
        //   start: todo.created_at,
        //   end: todo.updated_at || todo.created_at,
        // }));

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
          end: project.due_date || project.created_at, // Ensure an end date exists
        }));

        // for checking
        // console.log("Mapped Events:", [...todos, ...projects, ...tasks]); // Log events before setting state

        calendar.events.set([...projects, ...tasks]);
      } catch (error) {
        console.error("Error fetching events:", error);
      }
    };

    fetchEvents();
  }, []);

  return (
    <div
      className={`project-container ${isSidebarOpen ? "sidebar-open" : "sidebar-closed"}`}
    >
      <ScheduleXCalendar calendarApp={calendar} />
    </div>
  );
};

export default CalendarApp;
