import React, { useState } from 'react';
import { X, Calendar, Clock, Video, Building2, User, Mail, CheckCircle2 } from 'lucide-react';
import { Lead } from '../types/index.ts';
import { api } from '../services/api.ts';

interface ScheduleMeetingModalProps {
  isOpen: boolean;
  onClose: () => void;
  onMeetingScheduled: () => void;
  initialLead?: Lead | null;
  leads: Lead[];
}

export const ScheduleMeetingModal: React.FC<ScheduleMeetingModalProps> = ({
  isOpen,
  onClose,
  onMeetingScheduled,
  initialLead,
  leads,
}) => {
  const [selectedLeadId, setSelectedLeadId] = useState(initialLead?.id || leads[0]?.id || '');
  const [title, setTitle] = useState(
    initialLead ? `Discovery Demo - ${initialLead.companyName}` : 'Product Strategy Demo'
  );
  const [meetingDate, setMeetingDate] = useState(() => {
    const d = new Date();
    d.setDate(d.getDate() + 1);
    return d.toISOString().slice(0, 10);
  });
  const [meetingTime, setMeetingTime] = useState('14:00');
  const [duration, setDuration] = useState(30);
  const [notes, setNotes] = useState('Google Meet link will be generated automatically.');
  const [isSubmitting, setIsSubmitting] = useState(false);

  if (!isOpen) return null;

  const currentLead = leads.find((l) => l.id === selectedLeadId) || initialLead || leads[0];

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmitting(true);
    try {
      const scheduledDateTime = new Date(`${meetingDate}T${meetingTime}:00`).toISOString();
      await api.createMeeting({
        leadId: currentLead?.id,
        leadName: currentLead?.contactName || currentLead?.companyName,
        leadCompany: currentLead?.companyName,
        leadEmail: currentLead?.email,
        title,
        scheduledTime: scheduledDateTime,
        durationMinutes: duration,
        notes,
      });
      alert('Meeting scheduled and synced to Google Calendar!');
      onMeetingScheduled();
      onClose();
    } catch (err: any) {
      alert(err.message || 'Failed to schedule meeting');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div
      id="schedule-meeting-modal-overlay"
      onClick={onClose}
      className="fixed inset-0 bg-slate-950/40 z-50 flex items-center justify-center p-3 sm:p-4 backdrop-blur-2xs"
    >
      <div
        id="schedule-meeting-modal"
        onClick={(e) => e.stopPropagation()}
        className="bg-white rounded-xl shadow-2xl max-w-lg w-full overflow-hidden border border-slate-200 max-h-[92vh] flex flex-col"
      >
        <div className="p-4 border-b border-slate-200 flex items-center justify-between bg-slate-50 shrink-0">
          <div className="flex items-center gap-2">
            <Calendar className="w-4 h-4 text-purple-600" />
            <h3 className="text-sm font-bold text-slate-900">
              Schedule Google Meet Call
            </h3>
          </div>
          <button onClick={onClose} className="text-slate-400 hover:text-slate-600 p-1">
            <X className="w-4 h-4" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-4 sm:p-5 space-y-3.5 text-xs overflow-y-auto flex-1">
          <div>
            <label className="block font-semibold text-slate-700 mb-1">
              Select Prospect / Lead
            </label>
            <select
              id="select-meeting-lead"
              value={selectedLeadId}
              onChange={(e) => {
                setSelectedLeadId(e.target.value);
                const l = leads.find((item) => item.id === e.target.value);
                if (l) setTitle(`Discovery Demo - ${l.companyName}`);
              }}
              className="w-full px-3 py-2 rounded-lg border border-slate-200 bg-white"
            >
              {leads.map((l) => (
                <option key={l.id} value={l.id}>
                  {l.companyName} ({l.contactName || 'Decision Maker'}) • {l.email || 'No email'}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="block font-semibold text-slate-700 mb-1">
              Meeting Title
            </label>
            <input
              type="text"
              required
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              className="w-full px-3 py-2 rounded-lg border border-slate-200 focus:outline-hidden"
            />
          </div>

          <div className="grid grid-cols-3 gap-3">
            <div>
              <label className="block font-semibold text-slate-700 mb-1">
                Date
              </label>
              <input
                type="date"
                required
                value={meetingDate}
                onChange={(e) => setMeetingDate(e.target.value)}
                className="w-full px-2.5 py-1.5 rounded border border-slate-200"
              />
            </div>
            <div>
              <label className="block font-semibold text-slate-700 mb-1">
                Time
              </label>
              <input
                type="time"
                required
                value={meetingTime}
                onChange={(e) => setMeetingTime(e.target.value)}
                className="w-full px-2.5 py-1.5 rounded border border-slate-200"
              />
            </div>
            <div>
              <label className="block font-semibold text-slate-700 mb-1">
                Duration
              </label>
              <select
                value={duration}
                onChange={(e) => setDuration(Number(e.target.value))}
                className="w-full px-2.5 py-1.5 rounded border border-slate-200 bg-white"
              >
                <option value={15}>15 mins</option>
                <option value={30}>30 mins</option>
                <option value={45}>45 mins</option>
                <option value={60}>60 mins</option>
              </select>
            </div>
          </div>

          <div>
            <label className="block font-semibold text-slate-700 mb-1">
              Notes & Agenda
            </label>
            <textarea
              rows={2}
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              className="w-full p-2.5 rounded-lg border border-slate-200 text-xs"
            />
          </div>

          <div className="p-3 rounded-lg bg-purple-50 border border-purple-200 text-purple-900 text-[11px] flex items-center gap-2">
            <Video className="w-4 h-4 text-purple-600 shrink-0" />
            <span>
              Google Meet room link will be automatically generated and invited to{' '}
              <strong>{currentLead?.email || 'prospect'}</strong>. Lead stage will update to 'Meeting Scheduled'.
            </span>
          </div>

          <div className="pt-3 border-t border-slate-100 flex items-center justify-end gap-2.5">
            <button
              type="button"
              onClick={onClose}
              className="px-3.5 py-1.5 rounded-lg border border-slate-300 font-semibold text-slate-700 hover:bg-slate-50"
            >
              Cancel
            </button>
            <button
              id="btn-confirm-schedule-meeting"
              type="submit"
              disabled={isSubmitting}
              className="px-4 py-1.5 rounded-lg font-semibold bg-purple-600 hover:bg-purple-700 text-white shadow-2xs"
            >
              {isSubmitting ? 'Scheduling...' : 'Confirm Meeting'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
