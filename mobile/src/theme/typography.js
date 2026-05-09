import { Platform } from 'react-native';

export const fonts = {
  sans:    'DMSans',
  serif:   'DMSerifDisplay',
  regular: 'DMSans-Regular',
  medium:  'DMSans-Medium',
  semibold:'DMSans-SemiBold',
};

export const text = {
  h1:    { fontSize: 28, fontFamily: fonts.serif, letterSpacing: -0.5 },
  h2:    { fontSize: 22, fontFamily: fonts.serif, letterSpacing: -0.3 },
  h3:    { fontSize: 18, fontFamily: fonts.semibold, letterSpacing: -0.2 },
  title: { fontSize: 15, fontFamily: fonts.semibold },
  body:  { fontSize: 13, fontFamily: fonts.regular },
  small: { fontSize: 11, fontFamily: fonts.regular },
  micro: { fontSize: 9,  fontFamily: fonts.medium, letterSpacing: 0.05 },
  label: { fontSize: 10, fontFamily: fonts.semibold, letterSpacing: 0.12, textTransform: 'uppercase' },
};
