// eslint.config.js — la frontera la vigila la maquina
import boundaries from 'eslint-plugin-boundaries';

export default [{
  plugins: { boundaries },
  rules: {
    'boundaries/element-types': ['error', {
      default: 'disallow',
      rules: [
        { from: 'pages', allow: ['features', 'components', 'layouts'] },
        { from: 'features', allow: ['components', 'lib'] },
        { from: 'components', allow: ['components'] },
      ],
    }],
  },
}];
