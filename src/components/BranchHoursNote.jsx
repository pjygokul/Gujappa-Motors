import React from 'react';
import { Clock, Phone } from 'lucide-react';
import { getBranchContact } from '../data/contact';

/**
 * Compact dark-surface operating hours & direct phone strip shown under
 * each individual business hero.
 */
export function BranchHoursNote({ branchName }) {
  const contact = getBranchContact(branchName);
  const isClosedSunday = contact?.hoursSunday === 'Closed';

  return (
    <div className="mt-6 flex flex-wrap items-center gap-x-6 gap-y-2 border-t border-white/15 pt-4 text-xs text-slate-200">
      <div className="inline-flex flex-wrap items-center gap-x-2 gap-y-1">
        <Clock className="h-3.5 w-3.5 shrink-0 text-gujappa-orange" />
        <span>
          <strong className="font-semibold text-white">Mon – Sat:</strong>{' '}
          {contact?.hoursMonSat}
        </span>
        <span className="text-white/30">&middot;</span>
        <span>
          <strong className="font-semibold text-white">Sunday:</strong>{' '}
          <span className={isClosedSunday ? 'font-semibold text-gujappa-orange' : ''}>
            {isClosedSunday ? 'Closed' : contact?.hoursSunday}
          </span>
        </span>
      </div>

      {contact?.phones?.length > 0 && (
        <div className="inline-flex flex-wrap items-center gap-x-2.5 gap-y-1">
          <Phone className="h-3.5 w-3.5 shrink-0 text-gujappa-orange" />
          {contact.phones.map((phone) => (
            <a
              key={phone.raw}
              href={`tel:+${phone.raw}`}
              className="font-semibold text-white transition-colors hover:text-gujappa-orange"
            >
              {phone.display}
            </a>
          ))}
        </div>
      )}
    </div>
  );
}
