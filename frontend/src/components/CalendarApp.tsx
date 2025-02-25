import React, { useEffect, useState } from "react";
import { viewMonthGrid } from "@schedule-x/calendar";
import { useCalendarApp, ScheduleXCalendar } from "@schedule-x/react";
import {
  createViewDay,
  createViewMonthAgenda,
  createViewMonthGrid,
  createViewWeek,
} from "@schedule-x/calendar";
import { createEventsServicePlugin } from "@schedule-x/events-service";

import "@schedule-x/theme-default/dist/index.css";
import "../static/CalendarApp.css";

function CalendarApp() {
  const eventsService = useState(() => createEventsServicePlugin())[0];

  const calendar = useCalendarApp({
    views: [
      createViewDay(),
      createViewWeek(),
      createViewMonthGrid(),
      createViewMonthAgenda(),
    ],

    // isDark: true,

    defaultView: viewMonthGrid.name, // Set default view to month

    // theme: "shadcn", // ✅ Apply Shadcn theme

    events: [
      {
        id: "1",
        title: "Event 1",
        start: "2025-02-26",
        end: "2025-02-28",
      },
    ],
    plugins: [eventsService],
  });

  useEffect(() => {
    eventsService.getAll(); // ✅ Fetch all events
  }, []);

  return (
    <div>
      <ScheduleXCalendar calendarApp={calendar} />
    </div>
  );
}

export default CalendarApp;
