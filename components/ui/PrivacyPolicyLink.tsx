import { Linking } from 'react-native';

import { PRIVACY_POLICY_URL } from '@/lib/content/links';

import { Button } from './Button';

/** Opens Bloom's privacy policy on the website. */
export function PrivacyPolicyLink({ testID = 'privacy-policy' }: { testID?: string }) {
  return (
    <Button
      label="Read our privacy policy"
      icon="shield"
      variant="ghost"
      fullWidth
      onPress={() => Linking.openURL(PRIVACY_POLICY_URL).catch(() => undefined)}
      testID={testID}
    />
  );
}
