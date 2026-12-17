# AI TAGS INNOVATION – Website Upgrade Notes

## Included in this update

1. Live statistics on the homepage. The page reads aggregate visitor counts from `GET /api/visitors/analytics` and published project count from `GET /api/projects`.
2. Project Cost Calculator / scope planner. It collects service, scope, timeline and expected budget, then pre-fills the enquiry form. It does not invent a price.
3. Advanced portfolio search and sorting, alongside the existing category filters and project detail flow.
4. Quick Help Assistant with answers based on the site's existing service and contact information. This is a rule-based assistant, not a connected generative-AI service.
5. Client testimonial section. No fake testimonials were added; verified client feedback can be added after permission is obtained.
6. Technology showcase using the technology stack referenced in the project.
7. Dark/light theme toggle with a browser-local saved preference.
8. Enquiry status tracking using enquiry ID plus the phone number submitted with the enquiry.

## Backend changes

- `GET /api/visitors/analytics` is now public and returns only aggregate counts.
- `GET /api/enquiries/track/{id}?phoneNumber=...` is public but returns status details only when the submitted phone number matches the enquiry. It does not expose the full enquiry record.
- Existing admin enquiry endpoints remain protected.

## Deployment order

1. Deploy the updated `AITagBackend` first.
2. Confirm the backend is healthy and the new tracking endpoint is reachable.
3. Deploy the updated website folder to Netlify.
4. Submit a test enquiry, save its reference ID, and test tracking with the same phone number.
5. Test the statistics, portfolio search, calculator prefill, chat widget and theme toggle on desktop and mobile.

## Items requiring business input before final production polish

- Actual project pricing/rate bands are not present in the supplied source. The calculator therefore prepares a quote brief instead of showing an invented amount.
- No verified client testimonials were present in the supplied source. The testimonial area intentionally displays a feedback invitation until real approved reviews are supplied.
- The Quick Help assistant currently uses fixed FAQ responses. Connecting an external AI service would require a provider/API key and a secure backend integration.
