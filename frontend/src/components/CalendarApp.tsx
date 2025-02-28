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
// import "../static/CalendarApp.css";

function CalendarApp() {
  const eventsService = useState(() => createEventsServicePlugin())[0];
  const eventModal = createEventModalPlugin();

  const calendar = useCalendarApp({
    // isDark: true,

    views: [
      createViewDay(),
      createViewWeek(),
      createViewMonthGrid(),
      createViewMonthAgenda(),
    ],

    defaultView: viewMonthGrid.name, // Default view to month

    plugins: [eventsService, eventModal], // Attach the event modal plugin
    // plugins: [eventsService], // Attach the event modal plugin

    events: [
      {
        id: "1",
        title: "Project Meeting",
        start: "2025-02-26",
        end: "2025-02-26",
      },
      {
        id: "1",
        title: "Project Meeting",
        start: "2025-02-26",
        end: "2025-02-26",
      },
      {
        id: "2",
        title: "Code Review",
        start: "2025-02-28",
        end: "2025-02-28",
      },
    ],

    // onEventClick: (event) => {
    //   eventModal.open(event); // Open modal on event click
    // },

    // onCreateEvent: (eventData) => {
    //   const newEvent = {
    //     id: Math.random().toString(), // Unique ID
    //     title: eventData.title,
    //     start: eventData.start,
    //     end: eventData.end,
    //   };
    //
    //   eventsService.add(newEvent); // Save event to the service
    //   eventModal.close(); // Close modal after saving
    // },
  });

  useEffect(() => {
    eventsService.getAll();
  }, []);

  return (
    <div>
      <ScheduleXCalendar calendarApp={calendar} />
    </div>
  );
}

export default CalendarApp;
