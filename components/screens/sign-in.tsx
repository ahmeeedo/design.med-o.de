/**
 * The screen Sign in with its two neighbors: create an account and get a new password. One page, three short forms, and
 * the address people typed goes with them from one to the next.
 */
'use client';

import { useEffect, useRef, useState } from 'react';
import { Anchor, Eye, EyeOff } from 'lucide-react';
import { Alert } from '@med-o/ui/alert';
import { Button } from '@med-o/ui/button';
import { FieldErrors, Form } from '@med-o/ui/form';
import { Stack } from '@med-o/ui/layout';
import { Link } from '@med-o/ui/link';
import { InputAction, TextField } from '@med-o/ui/text-field';
import { ToastRegion } from '@med-o/ui/toast';

type View = 'sign-in' | 'create' | 'password' | 'sent';

const TITLES: Record<View, string> = {
  'sign-in': 'Sign in',
  create: 'Create your account',
  password: 'Get a new password',
  sent: 'Look into your inbox',
};

/** Stands for your server. The password is harbor-2026. */
async function signIn(password: string) {
  await new Promise((resolve) => setTimeout(resolve, 800));
  // Never say which of the two is wrong: it would tell strangers who has an account.
  if (password !== 'harbor-2026') throw new FieldErrors({}, 'The email or the password is not right.');
}
const request = () => new Promise<void>((resolve) => setTimeout(resolve, 800));

function PasswordField({ isNew }: { isNew: boolean }) {
  const [isVisible, setIsVisible] = useState(false);
  return (
    <TextField
      label="Password"
      name="password"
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
  const [view, setView] = useState<View>('sign-in');
  const [email, setEmail] = useState('');
  const [isSignedIn, setIsSignedIn] = useState(false);
  const heading = useRef<HTMLHeadingElement>(null);
  const hasMoved = useRef(false);

  // Another view is like another page: the focus goes to its heading.
  useEffect(() => {
    if (hasMoved.current) heading.current?.focus();
    hasMoved.current = false;
  }, [view]);
  const go = (next: View) => {
    hasMoved.current = true;
    setView(next);
  };

  const emailField = (
    <TextField
      label="Email"
      name="email"
      type="email"
      isRequired
      autoComplete="email"
      errorMessage="Enter an email address such as name@example.com."
      value={email}
      onChange={setEmail}
    />
  );
  const save = async (data: FormData) => {
    if (view === 'sign-in') {
      await signIn(String(data.get('password')));
      setIsSignedIn(true);
    } else {
      await request();
      go('sent');
    }
  };

  return (
    <Stack as="main" align="center" justify="center" style={{ minBlockSize: '100dvh', paddingInline: 'var(--medo-space-4)', paddingBlock: 'var(--medo-space-10)' }}>
      <Stack gap="group" style={{ inlineSize: '100%', maxInlineSize: 'var(--medo-size-width-2xl)' }}>
        <Stack gap="content">
          <Anchor aria-label="Harbor" role="img" size={32} color="var(--medo-color-text-brand)" />
          <h1 ref={heading} tabIndex={-1} className="medo-text-heading-lg">
            {TITLES[view]}
          </h1>
        </Stack>

        {isSignedIn && (
          <Alert tone="success" announce title="You are signed in">
            In your app, the start page opens now.
          </Alert>
        )}

        {view === 'sent' ? (
          <p className="medo-text-body-md">{`We sent a link to ${email}. It works for one hour. If nothing arrives, look into the spam folder.`}</p>
        ) : (
          <Form key={view} className="medo-stack medo-gap-fields" onSave={save}>
            {({ isPending }) => (
              <>
                {view === 'password' && <p className="medo-text-body-md">Tell us your address, and we send you a link.</p>}
                {emailField}
                {view !== 'password' && <PasswordField isNew={view === 'create'} />}
                {view === 'sign-in' && (
                  <div>
                    <Link href="#password" variant="standalone" size="sm" onPress={() => go('password')}>
                      Forgot your password?
                    </Link>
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

        <p className="medo-text-body-sm">
          {view === 'sign-in' ? 'New here? ' : 'You have a password? '}
          <Link href={view === 'sign-in' ? '#create' : '#sign-in'} onPress={() => go(view === 'sign-in' ? 'create' : 'sign-in')}>
            {view === 'sign-in' ? 'Create an account' : 'Sign in'}
          </Link>
        </p>
      </Stack>
      <ToastRegion />
    </Stack>
  );
}
