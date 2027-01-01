import { permanentRedirect } from 'next/navigation';

export default function OpenSourceRedirectPage() {
  permanentRedirect('/tools#open-source');
}
