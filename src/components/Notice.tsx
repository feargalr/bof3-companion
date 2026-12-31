/** Where rights holders and readers can reach the project. */
export const CONTACT_URL = 'https://github.com/feargalr/bof3-companion/issues';

export function Notice() {
  return (
    <div className="foot space-y-2">
      <p>
        An unofficial, non-commercial fan project, made with love to help people discover or return to Breath of Fire III.
        Not made, endorsed or supported by Capcom.
      </p>
      <p>
        Breath of Fire, its characters and story, and the official artwork and screenshots shown here, belong to Capcom. We
        claim no ownership of them. The guide text, code and gene drawings were made for this project.
      </p>
      <p>
        Rights holder with a concern?{' '}
        <a href={CONTACT_URL} className="underline" target="_blank" rel="noreferrer">
          Get in touch
        </a>{' '}
        and we'll respond promptly, including removing material where needed.
      </p>
    </div>
  );
}
