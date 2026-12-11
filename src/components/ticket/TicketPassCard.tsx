"use client";

import React from "react";
import { Download, Printer, Calendar, MapPin, Ticket } from "lucide-react";

interface TicketPassProps {
  registrationCode: string;
  participantName: string;
  participantEmail: string;
  ticketCategory: string;
  eventTitle: string;
  eventDate: string;
  eventTime: string;
  venue: string;
  organizerName: string;
  qrDataUrl: string;
}

export function TicketPassCard(props: TicketPassProps) {
  function handleDownloadQr() {
    const link = document.createElement("a");
    link.href = props.qrDataUrl;
    link.download = `${props.registrationCode}-ticket-qr.png`;
    link.click();
  }

  return (
    <div className="space-y-4 animate-scale-in">
      <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-xl hover-lift">
        <div className="bg-gradient-to-r from-indigo-600 via-indigo-500 to-cyan-500 bg-[length:200%_200%] animate-gradient-x px-6 py-5 text-white">
          <p className="text-xs font-semibold uppercase tracking-wider opacity-85">
            Official Free Event Pass
          </p>
          <h2 className="text-2xl font-bold mt-1">{props.eventTitle}</h2>
          <p className="text-xs opacity-90 mt-1">Hosted by {props.organizerName}</p>
        </div>

        <div className="p-6 flex flex-col sm:flex-row gap-6 items-center justify-between">
          <div className="space-y-3 flex-1 w-full">
            <div>
              <p className="text-xs uppercase tracking-wider text-slate-400 font-semibold">
                Attendee
              </p>
              <p className="text-lg font-bold text-slate-900">{props.participantName}</p>
              <p className="text-xs text-slate-500">{props.participantEmail}</p>
            </div>

            <div className="grid grid-cols-2 gap-3 pt-2 border-t border-slate-100">
              <div>
                <p className="text-[11px] uppercase tracking-wider text-slate-400 font-semibold">
                  Registration ID
                </p>
                <p className="font-mono text-sm font-bold text-indigo-700">
                  {props.registrationCode}
                </p>
              </div>
              <div>
                <p className="text-[11px] uppercase tracking-wider text-slate-400 font-semibold">
                  Category
                </p>
                <p className="inline-flex items-center gap-1 text-sm font-semibold text-slate-800">
                  <Ticket className="h-3.5 w-3.5 text-indigo-600" />
                  {props.ticketCategory}
                </p>
              </div>
            </div>

            <div className="space-y-1.5 pt-2 border-t border-slate-100 text-xs text-slate-600">
              <p className="flex items-center gap-2">
                <Calendar className="h-3.5 w-3.5 text-slate-400" />
                {props.eventDate} • {props.eventTime}
              </p>
              <p className="flex items-center gap-2">
                <MapPin className="h-3.5 w-3.5 text-slate-400" />
                {props.venue}
              </p>
            </div>
          </div>

          <div className="flex flex-col items-center rounded-xl border border-slate-200 bg-slate-50 p-3 shrink-0">
            <img
              src={props.qrDataUrl}
              alt={`QR Code for ${props.registrationCode}`}
              className="h-36 w-36"
            />
            <span className="text-[11px] font-mono text-slate-500 mt-1">
              Scan at check-in
            </span>
          </div>
        </div>
      </div>

      <div className="flex flex-wrap gap-3 justify-center print:hidden">
        <button
          type="button"
          onClick={handleDownloadQr}
          className="inline-flex items-center gap-2 rounded-xl bg-indigo-600 px-5 py-2.5 text-sm font-semibold text-white hover:bg-indigo-700"
        >
          <Download className="h-4 w-4" />
          Download QR Ticket (PNG)
        </button>
        <button
          type="button"
          onClick={() => window.print()}
          className="inline-flex items-center gap-2 rounded-xl border border-slate-300 bg-white px-5 py-2.5 text-sm font-semibold text-slate-700 hover:bg-slate-50"
        >
          <Printer className="h-4 w-4" />
          Print Pass
        </button>
      </div>
    </div>
  );
}
