import React, { useState, useRef, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { ChevronDown, ArrowRight, ShieldCheck, Clock, FlaskConical } from 'lucide-react';

// ─── Partner Labs Data ────────────────────────────────────────────────────────
const PARTNER_LABS = [
  {
    id: 1,
    abbr: 'MH',
    name: 'Metropolis',
    speciality: 'Oncology & Genetics',
    discount: '35%',
    badge: 'NABL · CAP',
    topTests: ['Comprehensive Oncology Panel', 'HbA1c + Lipid Profile', 'Vitamin D + B12'],
    href: '/tests?lab=metropolis',
  },
  {
    id: 2,
    abbr: 'LP',
    name: 'Dr. Lal PathLabs',
    speciality: 'Pathology & Haematology',
    discount: '30%',
    badge: 'NABL · ISO 9001',
    topTests: ['Full Body Checkup Elite', 'CBC + ESR + CRP', 'Thyroid Profile'],
    href: '/tests?lab=lalpathlab',
  },
  {
    id: 3,
    abbr: 'SR',
    name: 'SRL Diagnostics',
    speciality: 'Microbiology & Virology',
    discount: '28%',
    badge: 'NABL · JCI',
    topTests: ['Aarogyam Wellness Profile', 'HBsAg + Anti-HCV', 'Dengue Panel'],
    href: '/tests?lab=srl',
  },
  {
    id: 4,
    abbr: 'TC',
    name: 'Thyrocare',
    speciality: 'Thyroid & Preventive Health',
    discount: '40%',
    badge: 'NABL',
    topTests: ['Aarogyam 1.6 — 87 Tests', 'Thyroid Profile Total', 'Annual Health Package'],
    href: '/tests?lab=thyrocare',
  },
  {
    id: 5,
    abbr: 'SD',
    name: 'Suburban Diagnostics',
    speciality: 'Radiology & Imaging',
    discount: '25%',
    badge: 'NABL · ISO 15189',
    topTests: ['Full Body MRI Screening', 'Cardiac Risk Panel', 'Liver Function Advanced'],
    href: '/tests?lab=suburban',
  },
];

// ─── Component ────────────────────────────────────────────────────────────────
const PartnerLabsNavItem = () => {
  const [open, setOpen] = useState(false);
  const [hoveredId, setHoveredId] = useState(PARTNER_LABS[0].id);
  const ref = useRef(null);

  // Close on outside click
  useEffect(() => {
    const handler = (e) => {
      if (ref.current && !ref.current.contains(e.target)) setOpen(false);
    };
    document.addEventListener('mousedown', handler);
    return () => document.removeEventListener('mousedown', handler);
  }, []);

  // Close on Escape
  useEffect(() => {
    const handler = (e) => { if (e.key === 'Escape') setOpen(false); };
    document.addEventListener('keydown', handler);
    return () => document.removeEventListener('keydown', handler);
  }, []);

  const activeLab = PARTNER_LABS.find(l => l.id === hoveredId);

  return (
    <div ref={ref} className="relative">

      {/* ── Trigger button ── */}
      <button
        onClick={() => setOpen(o => !o)}
        className={`flex items-center gap-1.5 text-sm font-medium px-1 py-1 rounded transition-colors duration-150 select-none outline-none
          ${open
            ? 'text-teal-700'
            : 'text-gray-600 hover:text-gray-900'
          }`}
      >
        Partner Labs
        <ChevronDown
          className={`w-3.5 h-3.5 transition-transform duration-200 ${open ? 'rotate-180 text-teal-700' : 'text-gray-400'}`}
          strokeWidth={2.5}
        />
      </button>

      {/* ── Dropdown panel ── */}
      {open && (
        <div
          className="absolute top-full left-1/2 -translate-x-1/2 mt-3 z-50"
          style={{ width: '720px' }}
        >
          {/* Arrow pointer */}
          <div className="flex justify-center mb-0 relative z-10">
            <div className="w-3 h-3 bg-white border-l border-t border-gray-200 rotate-45 -mb-1.5" />
          </div>

          <div className="bg-white border border-gray-200 rounded-2xl shadow-xl overflow-hidden">

            {/* ── Top header strip ── */}
            <div className="flex items-center justify-between px-5 py-3.5 border-b border-gray-100 bg-gray-50">
              <div>
                <p className="text-[10px] font-bold tracking-[0.12em] uppercase text-teal-700">
                 THIS IS A TEST SECTION FOR NOW
                </p>
                <p className="text-[12px] text-gray-500 mt-0.5">
                  Home collection → partner lab analysis → verified digital report 
                </p>
              </div>
              <div className="flex items-center gap-4">
                <div className="flex items-center gap-1.5 text-[11px] font-semibold text-gray-500">
                  <ShieldCheck className="w-3.5 h-3.5 text-teal-600" strokeWidth={2} />
                  NABL Certified
                </div>
                <div className="flex items-center gap-1.5 text-[11px] font-semibold text-gray-500">
                  <Clock className="w-3.5 h-3.5 text-teal-600" strokeWidth={2} />
                  6–48 hr TAT
                </div>
                <div className="flex items-center gap-1.5 text-[11px] font-semibold text-gray-500">
                  <FlaskConical className="w-3.5 h-3.5 text-teal-600" strokeWidth={2} />
                  15,000+ tests
                </div>
            
              </div>
            </div>

            {/* ── Main body: Lab list + detail ── */}
            <div className="flex" style={{ minHeight: '280px' }}>

              {/* Lab list — left column */}
              <div className="w-[220px] flex-shrink-0 border-r border-gray-100 py-2">
                {PARTNER_LABS.map(lab => (
                  <Link
                    key={lab.id}
                    to={lab.href}
                    onMouseEnter={() => setHoveredId(lab.id)}
                    onClick={() => setOpen(false)}
                    className={`flex items-center gap-3 px-4 py-2.5 transition-colors duration-100 group relative
                      ${hoveredId === lab.id ? 'bg-gray-50' : 'hover:bg-gray-50/70'}`}
                    style={hoveredId === lab.id ? { boxShadow: 'inset 2px 0 0 #0f766e' } : {}}
                  >
                    {/* Monogram */}
                    <div className={`w-8 h-8 rounded-[6px] flex items-center justify-center text-[10px] font-extrabold flex-shrink-0 tracking-tight transition-all duration-150
                      ${hoveredId === lab.id
                        ? 'bg-teal-700 text-white'
                        : 'bg-gray-100 text-gray-700 group-hover:bg-gray-200'
                      }`}
                    >
                      {lab.abbr}
                    </div>

                    <div className="flex-1 min-w-0">
                      <p className={`text-[13px] font-semibold truncate transition-colors duration-100
                        ${hoveredId === lab.id ? 'text-gray-900' : 'text-gray-700'}`}>
                        {lab.name}
                      </p>
                      <p className="text-[10px] text-gray-400 truncate">{lab.speciality}</p>
                    </div>

                    <span className="text-[10px] font-bold text-teal-700 bg-teal-50 px-1.5 py-0.5 rounded flex-shrink-0">
                      {lab.discount}
                    </span>
                  </Link>
                ))}
              </div>

              {/* Detail panel — right column */}
              {activeLab && (
                <div className="flex-1 p-5 flex flex-col justify-between">
                  {/* Lab identity */}
                  <div>
                    <div className="flex items-start justify-between gap-3 mb-4">
                      <div className="flex items-center gap-3">
                        <div className="w-10 h-10 rounded-xl bg-teal-700 flex items-center justify-center text-[12px] font-extrabold text-white flex-shrink-0 tracking-tight">
                          {activeLab.abbr}
                        </div>
                        <div>
                          <p className="text-[15px] font-bold text-gray-900 leading-tight">{activeLab.name}</p>
                          <p className="text-[11px] text-gray-400">{activeLab.speciality}</p>
                        </div>
                      </div>

                      {/* Discount callout */}
                      <div className="text-right px-3.5 py-2 bg-teal-50 border border-teal-100 rounded-xl flex-shrink-0">
                        <p className="text-[8px] font-bold tracking-[0.1em] uppercase text-teal-600 mb-0.5">
                          Partner pricing
                        </p>
                        <p className="text-[22px] font-extrabold text-teal-700 leading-none tracking-tight">
                          {activeLab.discount}
                        </p>
                        <p className="text-[9px] text-teal-500 mt-0.5">off MRP</p>
                      </div>
                    </div>

                    {/* Cert badge */}
                    <div className="flex items-center gap-1.5 mb-4">
                      <span className="inline-flex items-center gap-1.5 text-[10px] font-semibold text-teal-700 bg-teal-50 border border-teal-100 px-2 py-1 rounded">
                        <span className="w-1.5 h-1.5 rounded-full bg-teal-600 flex-shrink-0" />
                        {activeLab.badge}
                      </span>
                    </div>

                    {/* Rule + label */}
                    <p className="text-[9px] font-bold tracking-[0.12em] uppercase text-gray-400 mb-2 flex items-center gap-2">
                      Popular Tests
                      <span className="flex-1 h-px bg-gray-100 inline-block" />
                    </p>

                    {/* Top tests */}
                    <div className="space-y-1">
                      {activeLab.topTests.map(test => (
                        <Link
                          key={test}
                          to={`${activeLab.href}&test=${encodeURIComponent(test)}`}
                          onClick={() => setOpen(false)}
                          className="flex items-center justify-between gap-3 py-1.5 px-2 rounded-lg hover:bg-gray-50 transition-all duration-100 group/test"
                        >
                          <span className="text-[12.5px] font-medium text-gray-600 group-hover/test:text-gray-900 transition-colors">
                            {test}
                          </span>
                          <ArrowRight
                            className="w-3 h-3 text-gray-300 group-hover/test:text-teal-600 group-hover/test:translate-x-0.5 transition-all flex-shrink-0"
                            strokeWidth={2}
                          />
                        </Link>
                      ))}
                    </div>
                  </div>

                  {/* CTA */}
                  <div className="mt-4 pt-4 border-t border-gray-100 flex items-center justify-between gap-3">
                    <p className="text-[11px] text-gray-400 leading-relaxed">
                      We collect your sample & send to {activeLab.name}'s certified lab.
                    </p>
                    <Link
                      to={activeLab.href}
                      onClick={() => setOpen(false)}
                      className="flex items-center gap-1.5 text-[12px] font-semibold text-white bg-teal-700 px-4 py-2 rounded-xl hover:bg-teal-800 transition-all hover:-translate-y-px flex-shrink-0 whitespace-nowrap"
                    >
                      View all tests
                      <ArrowRight className="w-3 h-3" strokeWidth={2.5} />
                    </Link>
                  </div>
                </div>
              )}
            </div>

            {/* ── Bottom strip: "View all partners" ── */}
            <div className="border-t border-gray-100 px-5 py-3 bg-gray-50 flex items-center justify-between">
              <p className="text-[11px] text-gray-400">
                Exclusive pricing available only through home collection booking
              </p>
              <Link
                to="/partner-labs"
                onClick={() => setOpen(false)}
                className="flex items-center gap-1 text-[12px] font-semibold text-teal-700 hover:text-teal-800 transition-colors"
              >
                View all partner labs
                <ArrowRight className="w-3 h-3" strokeWidth={2.5} />
              </Link>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default PartnerLabsNavItem;