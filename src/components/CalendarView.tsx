import React from 'react';
import {
  Calendar as CalendarIcon,
  Video,
  Clock,
  Building2,
  User,
  Plus,
  ExternalLink,
  CheckCircle2,
  Share2,
} from 'lucide-react';
import { Meeting, SystemSettings } from '../types/index.ts';

interface CalendarViewProps {
  meetings: Meeting[];
  settings: SystemSettings;
  onOpenScheduleModal: () => void;
  onSelectLead: (leadId: string) => void;
}

export const CalendarView: React.FC<CalendarViewProps> = ({
  meetings,
  settings,
  onOpenScheduleModal,
  onSelectLead,
}) => {
  return (
    <div id="view-calendar" className="p-4 sm:p-6 space-y-6 max-w-7xl mx-auto">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-xl font-bold text-slate-900 tracking-tight flex items-center gap-2">
            <CalendarIcon className="w-5 h-5 text-indigo-600" />
            Calendar & Google Meet Bookings
          </h2>
          <p className="text-xs text-slate-500 mt-1">
            Synchronized sales calls, client discovery meetings, and automated demo scheduling.
          </p>
        </div>

        <div className="flex items-center gap-2.5">
          <a
            href={settings.calendarBookingUrl}
            target="_blank"
            rel="noreferrer"
            className="flex items-center gap-1.5 px-3 py-2 rounded-lg text-xs font-semibold text-slate-700 bg-white border border-slate-200 hover:bg-slate-50 transition-colors shadow-2xs"
          >
            <Share2 className="w-3.5 h-3.5" />
            Public Booking Page
          </a>
          <button
            id="btn-calendar-new-meeting"
            onClick={onOpenScheduleModal}
            className="flex items-center gap-1.5 px-4 py-2 rounded-lg text-xs font-semibold text-white bg-purple-600 hover:bg-purple-700 transition-colors shadow-sm"
          >
            <Plus className="w-3.5 h-3.5" />
            Schedule Call
          </button>
        </div>
      </div>

      {/* Booking Calendar Link Card */}
      <div className="p-4 rounded-xl bg-purple-50/60 border border-purple-200 text-purple-950 flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs">
        <div>
          <span className="font-bold block">Google Calendar Auto-Booking URL:</span>
          <span className="font-mono text-[11px] text-purple-700 break-all">
            {settings.calendarBookingUrl}
          </span>
        </div>
        <div className="flex items-center gap-2 shrink-0">
          <span className="px-2.5 py-1 rounded bg-purple-100 text-purple-800 font-semibold text-[11px]">
            Google Workspace Sync Active
          </span>
        </div>
      </div>

      {/* Meetings Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {meetings.length > 0 ? (
          meetings.map((meeting) => (
            <div
              key={meeting.id}
              className="p-5 rounded-xl bg-white border border-slate-200/80 shadow-2xs hover:border-slate-300 transition-all space-y-3"
            >
              <div className="flex items-start justify-between gap-3">
                <div>
                  <h3 className="text-sm font-bold text-slate-900 leading-snug">
                    {meeting.title}
                  </h3>
                  <div className="text-xs text-slate-500 mt-1 flex items-center gap-2">
                    <span
                      onClick={() => onSelectLead(meeting.leadId)}
                      className="font-semibold text-slate-800 hover:text-indigo-600 cursor-pointer"
                    >
                      {meeting.leadCompany}
                    </span>
                    <span>•</span>
                    <span>{meeting.leadName}</span>
                  </div>
                </div>

                <span className="px-2.5 py-0.5 rounded-full text-[10px] font-bold uppercase tracking-wider bg-emerald-100 text-emerald-800 border border-emerald-200 shrink-0">
                  {meeting.status}
                </span>
              </div>

              <div className="pt-2 border-t border-slate-100 grid grid-cols-2 gap-2 text-xs text-slate-600">
                <div className="flex items-center gap-2">
                  <Clock className="w-3.5 h-3.5 text-slate-400" />
                  <span>
                    {new Date(meeting.scheduledTime).toLocaleString([], {
                      weekday: 'short',
                      month: 'short',
                      day: 'numeric',
                      hour: '2-digit',
                      minute: '2-digit',
                    })}{' '}
                    ({meeting.durationMinutes} min)
                  </span>
                </div>

                <div className="flex items-center gap-2 truncate">
                  <Video className="w-3.5 h-3.5 text-purple-600 shrink-0" />
                  {meeting.meetUrl ? (
                    <a
                      href={meeting.meetUrl}
                      target="_blank"
                      rel="noreferrer"
                      className="text-purple-600 hover:underline font-semibold flex items-center gap-1 truncate"
                    >
                      Open Meet Call <ExternalLink className="w-3 h-3" />
                    </a>
                  ) : (
                    <span>Meet Room Ready</span>
                  )}
                </div>
              </div>

              {meeting.notes && (
                <p className="text-[11px] text-slate-500 bg-slate-50 p-2.5 rounded-lg border border-slate-100">
                  {meeting.notes}
                </p>
              )}
            </div>
          ))
        ) : (
          <div className="col-span-2 p-12 text-center bg-white rounded-xl border border-dashed border-slate-300 text-slate-500 space-y-3">
            <CalendarIcon className="w-8 h-8 text-slate-400 mx-auto" />
            <h3 className="text-sm font-bold text-slate-800">No calls scheduled</h3>
            <p className="text-xs text-slate-400">
              When prospects request meetings or book via calendar, they will appear here.
            </p>
            <button
              onClick={onOpenScheduleModal}
              className="px-4 py-2 rounded-lg text-xs font-semibold bg-purple-600 text-white hover:bg-purple-700"
            >
              Schedule Meeting
            </button>
          </div>
        )}
      </div>
    </div>
  );
};
