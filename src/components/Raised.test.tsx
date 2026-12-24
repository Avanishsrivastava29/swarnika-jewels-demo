import { Children, isValidElement, type ReactElement, type ReactNode } from 'react';
import { StyleSheet, Text, type StyleProp, type ViewStyle } from 'react-native';

import { Raised } from './Raised';

type Box = ReactElement<{ style?: StyleProp<ViewStyle>; children?: ReactNode }>;

/**
 * Android and iOS stretch a box that has flexGrow into any spare height; browsers do not.
 * That once turned buttons into full-height bars on phones only, so it is checked here.
 */
describe('Raised', () => {
  const root = Raised({ children: <Text>Login</Text> }) as Box;
  const layers = Children.toArray(root.props.children).filter(isValidElement) as Box[];
  const styles = layers.map((l) => StyleSheet.flatten(l.props.style) ?? {});

  it('takes its size from the content alone', () => {
    for (const style of [StyleSheet.flatten(root.props.style) ?? {}, ...styles]) {
      expect(style.flex).toBeUndefined();
      expect(style.flexGrow).toBeUndefined();
      expect(style.height).toBeUndefined();
      expect(style.minHeight).toBeUndefined();
    }
  });

  it('draws the shadow and the face behind the content', () => {
    expect(styles.map((s) => s.position)).toEqual(['absolute', 'absolute', undefined]);
  });
});
