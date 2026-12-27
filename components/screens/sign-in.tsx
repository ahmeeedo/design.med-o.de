/**
 * The screen Sign in with its two neighbors: create an account and get a new password. The form stands on one side, a
 * picture of the brand on the other; a phone shows the form alone. The address goes along from one view to the next.
 */
'use client';

import { useEffect, useRef, useState } from 'react';
import { ArrowLeft, Eye, EyeOff, KeyRound, MailCheck } from 'lucide-react';
import { MOBILE_QUERY, useMediaQuery } from '@med-o/ui';
import { Button } from '@med-o/ui/button';
import { Divider } from '@med-o/ui/divider';
import { FieldErrors, Form } from '@med-o/ui/form';
import { Image } from '@med-o/ui/image';
import { Stack } from '@med-o/ui/layout';
import { Link } from '@med-o/ui/link';
import { InputAction, TextField } from '@med-o/ui/text-field';
import { ToastRegion } from '@med-o/ui/toast';
import { Logo } from './logo';

type View = 'sign-in' | 'create' | 'password' | 'sent' | 'done';

const TEXTS: Record<View, [title: string, text: string]> = {
  'sign-in': ['Welcome back', 'Sign in to go on where you stopped.'],
  create: ['Create your account', 'It takes a minute and costs nothing.'],
  password: ['Get a new password', 'Tell us your address, and we send you a link.'],
  sent: ['Look into your inbox', 'The link works for one hour. If nothing arrives, look into the spam folder.'],
  done: ['You are signed in', 'In your app, the start page opens now.'],
};

const request = () => new Promise<void>((resolve) => setTimeout(resolve, 800));

/** Stands for your server. The password is harbor-2026. */
async function signIn(password: string) {
  await request();
  // Never say which of the two is wrong: it would tell strangers who has an account.
  if (password !== 'harbor-2026') throw new FieldErrors({}, 'The email or the password is not right.');
}

function PasswordField({ isNew }: { isNew: boolean }) {
  const [isVisible, setIsVisible] = useState(false);
  return (
    <TextField
      label="Password"
      name="password"
      size="lg"
      type={isVisible ? 'text' : 'password'}
      isRequired
      minLength={isNew ? 10 : undefined}
      autoComplete={isNew ? 'new-password' : 'current-password'}
      description={isNew ? 'At least 10 characters. A short sentence works well.' : undefined}
      errorMessage={isNew ? 'Use at least 10 characters.' : 'Enter your password.'}
      trailing={
        <InputAction
          aria-label={isVisible ? 'Hide password' : 'Show password'}
          icon={isVisible ? <EyeOff /> : <Eye />}
          onPress={() => setIsVisible(!isVisible)}
        />
      }
    />
  );
}

export function SignInScreen() {
  const isPhone = useMediaQuery(MOBILE_QUERY);
  const [view, setView] = useState<View>('sign-in');
  const [email, setEmail] = useState('');
  const [isPasskey, setIsPasskey] = useState(false);
  const heading = useRef<HTMLHeadingElement>(null);
  const hasMoved = useRef(false);
  const [title, text] = TEXTS[view];

  // Another view is like another page: the focus goes to its heading.
  useEffect(() => {
    if (hasMoved.current) heading.current?.focus();
    hasMoved.current = false;
  }, [view]);
  const go = (next: View) => {
    hasMoved.current = true;
    setView(next);
  };

  const withPasskey = async () => {
    setIsPasskey(true);
    await request();
    setIsPasskey(false);
    go('done');
  };
  const save = async (data: FormData) => {
    if (view === 'sign-in') {
      await signIn(String(data.get('password')));
      go('done');
    } else {
      await request();
      go('sent');
    }
  };

  return (
    <div style={{ display: 'flex', minBlockSize: '100dvh' }}>
      <Stack
        as="main"
        justify="between"
        gap="group"
        style={{ flex: 1, minInlineSize: 0, padding: isPhone ? 'var(--medo-space-6) var(--medo-space-4)' : 'var(--medo-space-8)' }}
      >
        <Logo />

        <Stack gap="fields" style={{ inlineSize: '100%', maxInlineSize: 'var(--medo-size-width-2xl)', marginInline: 'auto' }}>
          {view === 'sent' && <MailCheck aria-hidden="true" size={32} color="var(--medo-color-text-brand)" />}
          <div>
            <h1 ref={heading} tabIndex={-1} className="medo-text-heading-xl" style={{ outline: 'none' }}>
              {title}
            </h1>
            <p className="medo-text-body-md medo-text-secondary">{view === 'sent' ? `We wrote to ${email}. ${text}` : text}</p>
          </div>

          {view === 'sign-in' && (
            <>
              <Button variant="secondary" size="lg" startIcon={<KeyRound />} isPending={isPasskey} onPress={withPasskey}>
                Sign in with a passkey
              </Button>
              <Stack direction="horizontal" align="center">
                <Divider isDecorative style={{ flex: 1, alignSelf: 'center' }} />
                <span className="medo-text-body-sm medo-text-secondary">or with your password</span>
                <Divider isDecorative style={{ flex: 1, alignSelf: 'center' }} />
              </Stack>
            </>
          )}

          {(view === 'sign-in' || view === 'create' || view === 'password') && (
            <Form key={view} className="medo-stack medo-gap-fields" onSave={save}>
              {({ isPending }) => (
                <>
                  <TextField
                    label="Email"
                    name="email"
                    type="email"
                    size="lg"
                    isRequired
                    autoComplete="email"
                    errorMessage="Enter an email address such as name@example.com."
                    value={email}
                    onChange={setEmail}
                  />
                  {view === 'create' && <PasswordField isNew />}
                  {view === 'sign-in' && (
                    // The link stands right below the field, and it stays there when the field shows an error.
                    <div>
                      <PasswordField isNew={false} />
                      <div style={{ marginBlockStart: 'var(--medo-space-1)' }}>
                        <Link href="#password" variant="standalone" size="sm" onPress={() => go('password')}>
                          Forgot your password?
                        </Link>
                      </div>
                    </div>
                  )}
                  <Button type="submit" size="lg">
                    {view === 'sign-in' && (isPending ? 'Signing in…' : 'Sign in')}
                    {view === 'create' && (isPending ? 'Creating…' : 'Create account')}
                    {view === 'password' && (isPending ? 'Sending…' : 'Send the link')}
                  </Button>
                </>
              )}
            </Form>
          )}

          {view === 'sign-in' ? (
            <p className="medo-text-body-sm">
              New here?{' '}
              <Link href="#create" onPress={() => go('create')}>
                Create an account
              </Link>
            </p>
          ) : (
            <div>
              <Button variant="text" startIcon={<ArrowLeft />} onPress={() => go('sign-in')}>
                Back to sign in
              </Button>
            </div>
          )}
        </Stack>

        <p className="medo-text-caption medo-text-secondary">© 2026 Harbor</p>
      </Stack>

      {!isPhone && (
        <div
          style={{
            position: 'sticky',
            insetBlockStart: 0,
            boxSizing: 'border-box',
            flex: 1,
            blockSize: '100dvh',
            padding: 'var(--medo-space-3)',
            paddingInlineStart: 0,
          }}
        >
          <Image
            src="/example-pictures/harbor.svg"
            alt=""
            radius="lg"
            overlay={{ title: 'All your orders in one calm place.', meta: 'Harbor, for small shops' }}
            style={{ blockSize: '100%' }}
          />
        </div>
      )}
      <ToastRegion />
    </div>
  );
}
