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

const CalendarApp: React.FC = () => {
  const eventsService = useState(() => createEventsServicePlugin())[0];
  const eventModal = createEventModalPlugin();

  // Move configuration outside of useEffect and include it in useCalendarApp
  const calendar = useCalendarApp({
    views: [
      // createViewDay(),
      // createViewWeek(),
      createViewMonthGrid(),
      createViewMonthAgenda(),
    ],
    defaultView: viewMonthGrid.name,
    plugins: [eventsService, eventModal],
    calendars: {
      tasks: {
        colorName: "tasks",
        lightColors: {
          main: "#808080",
          container: "#d7d7d7",
          onContainer: "#594800",
        },
        darkColors: {
          main: "#fff5c0",
          onContainer: "#fff5de",
          container: "#a29742",
        },
      },
      projects: {
        colorName: "projects",
        lightColors: {
          main: "#f91c45",
          container: "#ffd2dc",
          onContainer: "#59000d",
        },
        darkColors: {
          main: "#ffc0cc",
          onContainer: "#ffdee6",
          container: "#a24258",
        },
      },
    },
  });

  useEffect(() => {
    const fetchEvents = async () => {
      try {
        const resTask = await fetch("http://localhost:3000/api/tasks/user", {
          method: "GET",
          credentials: "include",
        });

        const resPro = await fetch("http://localhost:3000/api/projects/user", {
          method: "GET",
          credentials: "include",
        });

        const dataTask = (await resTask.json()).results as Task[];
        const dataProject = (await resPro.json()).results as Project[];

        const tasks: CalendarEvent[] = dataTask.map((task) => ({
          id: `task-${task.id}`,
          title:
            task.status === "completed"
              ? `✅ Task: ${task.name}`
              : `📝 Due Date: ${task.name}`,
          start: task.due_date,
          end: task.due_date || task.created_at,
          calendarId: "tasks",
        }));

        const projects: CalendarEvent[] = dataProject.map((project) => ({
          id: `project-${project.id}`,
          title: `📂 Project: ${project.name}`,
          start: project.due_date,
          end: project.due_date || project.created_at,
          calendarId: "projects",
        }));

        // Update the calendar with the new events
        calendar.events.set([...projects, ...tasks]);
      } catch (error) {
        console.error("Error fetching events:", error);
      }
    };

    fetchEvents();
  }, [calendar]);

  return (
    <div>
      <ScheduleXCalendar calendarApp={calendar} />
    </div>
  );
};

export default CalendarApp;
