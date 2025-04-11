/**
 * @jest-environment jsdom
 */

describe('utils', () => {

  const utils = require('../utils');

  describe('formatString', () => {
    it('should return same string without variables', function () {
      const string = 'Farouq Nadeeb';
      expect(utils.formatString(string, {}))
        .toEqual(string);
    });

    it('should replace alphanumeric variables', function () {
      const name = 'Farouq';
      const lastName = 'Nadeeb';
      expect(utils.formatString('{name} {lastName}', {
        name, lastName,
      })).toEqual(`${name} ${lastName}`);
    });

    it('should replace kebab-case variables', function () {
      const name = 'Farouq';
      const lastName = 'Nadeeb';
      expect(utils.formatString('{name} {last-name}', {
        name, ['last-name']: lastName,
      })).toEqual(`${name} ${lastName}`);
    });

    it('should throw on non-existent variables', function () {
      const name = 'Farouq';
      const lastName = 'Nadeeb';
      expect(() => {
        utils.formatString('{name} {lastName} - born {dob}', {
          name, lastName,
        });
      }).toThrow('Cannot find variable \'dob\' in context');
    });

  });

  describe('filterByKey', () => {
    it('should create object with keys that don\'t start with a string', function () {
      expect(utils.filterByKey({
        removeThis: 'lol',
        removeThat: 'rofl',
        removeAnother: 'do eet!',
        keepMe: 'kept',
        keepThem: 'kept',
      }, (key) => !key.startsWith('remove')))
        .toEqual({
          keepMe: 'kept',
          keepThem: 'kept',
        });
    });

    it('should fail without a filter function', function () {
      expect(() => {
        utils.filterByKey({
          a: true,
          b: true,
        });
      }).toThrow('undefined is not a function');
    });

  });

  describe('matchesSavedMap', () => {
    const testCases = [
      {
        name: [
          'without matching type flag',
          'without domain-only flag',
          'case insensitive',
          'without path',
          'with no container',
          'should match url',
        ],
        args: [
          'https://duckduckgo.com',
          undefined,
          {
            host: 'duckduckgo.com',
          },
        ],
        result: true,
      },
      {
        name: [
          'without matching type flag',
          'without domain-only flag',
          'case insensitive',
          'without path',
          'with matching container',
          'should match url',
        ],
        args: [
          'https://duckduckgo.com',
          'some container',
          {
            host: '<some container>duckduckgo.com',
          },
        ],
        result: true,
      },
      {
        name: [
          'without matching type flag',
          'without domain-only flag',
          'case insensitive',
          'without path',
          'with empty container',
          'should match url',
        ],
        args: [
          'https://duckduckgo.com',
          '',
          {
            host: '<>duckduckgo.com',
          },
        ],
        result: true,
      },
      {
        name: [
          'without matching type flag',
          'without domain-only flag',
          'case insensitive',
          'without path',
          'with any container when unspecified',
          'should match url',
        ],
        args: [
          'https://duckduckgo.com',
          'some container',
          {
            host: 'duckduckgo.com',
          },
        ],
        result: true,
      },
      {
        name: [
          'without matching type flag',
          'without domain-only flag',
          'case insensitive',
          'without path',
          'with mismatched container',
          'should not match url',
        ],
        args: [
          'https://duckduckgo.com',
          'some container',
          {
            host: '<other container>duckduckgo.com',
          },
        ],
        result: false,
      },
      {
        name: [
          'without matching type flag',
          'without domain-only flag',
          'case insensitive',
          'with path and matching domain',
          'with no container',
          'should match url',
        ],
        args: [
          'https://duckduckgo.com/?q=search+me+baby',
          undefined,
          {
            host: 'duckduckgo.com',
          },
        ],
        result: true,
      },
      {
        name: [
          'without matching type flag',
          'without domain-only flag',
          'case insensitive',
          'with path and matching domain',
          'with matching container',
          'should match url',
        ],
        args: [
          'https://duckduckgo.com/?q=search+me+baby',
          'some container',
          {
            host: '<some container>duckduckgo.com',
          },
        ],
        result: true,
      },
      {
        name: [
          'without matching type flag',
          'without domain-only flag',
          'case insensitive',
          'with path and matching domain',
          'with empty container',
          'should match url',
        ],
        args: [
          'https://duckduckgo.com/?q=search+me+baby',
          '',
          {
            host: '<>duckduckgo.com',
          },
        ],
        result: true,
      },
      {
        name: [
          'without matching type flag',
          'without domain-only flag',
          'case insensitive',
          'with path and matching domain',
          'with any container when unspecified',
          'should match url',
        ],
        args: [
          'https://duckduckgo.com/?q=search+me+baby',
          'some container',
          {
            host: 'duckduckgo.com',
          },
        ],
        result: true,
      },
      {
        name: [
          'without matching type flag',
          'without domain-only flag',
          'case insensitive',
          'with path and matching domain',
          'with mismatched container',
          'should not match url',
        ],
        args: [
          'https://duckduckgo.com/?q=search+me+baby',
          'some container',
          {
            host: '<other container>duckduckgo.com',
          },
        ],
        result: false,
      },
      {
        name: [
          'without matching type flag',
          'without domain-only flag',
          'case insensitive',
          'with path and matching path',
          'with no container',
          'should not match url',
        ],
        args: [
          'https://google.com/?q=duckduckgo.com',
          undefined,
          {
            host: 'duckduckgo.com',
          },
        ],
        result: false,
      },
      {
        name: [
          'without matching type flag',
          'without domain-only flag',
          'case insensitive',
          'with path and matching path',
          'with matching container',
          'should not match url',
        ],
        args: [
          'https://google.com/?q=duckduckgo.com',
          'some container',
          {
            host: '<some container>duckduckgo.com',
          },
        ],
        result: false,
      },
      {
        name: [
          'without matching type flag',
          'without domain-only flag',
          'case insensitive',
          'with path and matching path',
          'with empty container',
          'should not match url',
        ],
        args: [
          'https://google.com/?q=duckduckgo.com',
          '',
          {
            host: '<>duckduckgo.com',
          },
        ],
        result: false,
      },
      {
        name: [
          'without matching type flag',
          'without domain-only flag',
          'case insensitive',
          'with path and matching path',
          'with any container when unspecified',
          'should not match url',
        ],
        args: [
          'https://google.com/?q=duckduckgo.com',
          'some container',
          {
            host: 'duckduckgo.com',
          },
        ],
        result: false,
      },
      {
        name: [
          'without matching type flag',
          'without domain-only flag',
          'case insensitive',
          'with path and matching path',
          'with mismatched container',
          'should not match url',
        ],
        args: [
          'https://google.com/?q=duckduckgo.com',
          'some container',
          {
            host: '<other container>duckduckgo.com',
          },
        ],
        result: false,
      },

      {
        name: [
          'without matching type flag',
          'without domain-only flag',
          'case insensitive',
          'with path and no match',
          'with no container',
          'should not match url',
        ],
        args: [
          'https://google.com/?q=yahoo.com',
          undefined,
          {
            host: 'duckduckgo.com',
          },
        ],
        result: false,
      },
      {
        name: [
          'without matching type flag',
          'without domain-only flag',
          'case insensitive',
          'with path and no match',
          'with matching container',
          'should not match url',
        ],
        args: [
          'https://google.com/?q=yahoo.com',
          'some container',
          {
            host: '<some container>duckduckgo.com',
          },
        ],
        result: false,
      },
      {
        name: [
          'without matching type flag',
          'without domain-only flag',
          'case insensitive',
          'with path and no match',
          'with empty container',
          'should not match url',
        ],
        args: [
          'https://google.com/?q=yahoo.com',
          '',
          {
            host: '<>duckduckgo.com',
          },
        ],
        result: false,
      },
      {
        name: [
          'without matching type flag',
          'without domain-only flag',
          'case insensitive',
          'with path and no match',
          'with any container when unspecified',
          'should not match url',
        ],
        args: [
          'https://google.com/?q=yahoo.com',
          'some container',
          {
            host: 'duckduckgo.com',
          },
        ],
        result: false,
      },
      {
        name: [
          'without matching type flag',
          'without domain-only flag',
          'case insensitive',
          'with path and no match',
          'with mismatched container',
          'should not match url',
        ],
        args: [
          'https://google.com/?q=yahoo.com',
          'some container',
          {
            host: '<other container>duckduckgo.com',
          },
        ],
        result: false,
      },
      {
        name: [
          'without matching type flag',
          'without domain-only flag',
          'case sensitive',
          'without path',
          'with no container',
          'should match url',
        ],
        args: [
          'https://ducKDuckgo.com',
          undefined,
          {
            host: 'duckduckgo.com',
          },
        ],
        result: true,
      },
      {
        name: [
          'without matching type flag',
          'without domain-only flag',
          'case sensitive',
          'without path',
          'with matching container',
          'should match url',
        ],
        args: [
          'https://ducKDuckgo.com',
          'some container',
          {
            host: '<some container>duckduckgo.com',
          },
        ],
        result: true,
      },
      {
        name: [
          'without matching type flag',
          'without domain-only flag',
          'case sensitive',
          'without path',
          'with empty container',
          'should match url',
        ],
        args: [
          'https://ducKDuckgo.com',
          '',
          {
            host: '<>duckduckgo.com',
          },
        ],
        result: true,
      },
      {
        name: [
          'without matching type flag',
          'without domain-only flag',
          'case sensitive',
          'without path',
          'with any container when unspecified',
          'should match url',
        ],
        args: [
          'https://ducKDuckgo.com',
          'some container',
          {
            host: 'duckduckgo.com',
          },
        ],
        result: true,
      },
      {
        name: [
          'without matching type flag',
          'without domain-only flag',
          'case sensitive',
          'without path',
          'with mismatched container',
          'should not match url',
        ],
        args: [
          'https://ducKDuckgo.com',
          'some container',
          {
            host: '<other container>duckduckgo.com',
          },
        ],
        result: false,
      },
      {
        name: [
          'without matching type flag',
          'without domain-only flag',
          'case sensitive',
          'with path and matching domain',
          'with no container',
          'should match url',
        ],
        args: [
          'https://ducKDuckgo.com/?q=search+me+baby',
          undefined,
          {
            host: 'duckduckgo.com',
          },
        ],
        result: true,
      },
      {
        name: [
          'without matching type flag',
          'without domain-only flag',
          'case sensitive',
          'with path and matching domain',
          'with matching container',
          'should match url',
        ],
        args: [
          'https://ducKDuckgo.com/?q=search+me+baby',
          'some container',
          {
            host: '<some container>duckduckgo.com',
          },
        ],
        result: true,
      },
      {
        name: [
          'without matching type flag',
          'without domain-only flag',
          'case sensitive',
          'with path and matching domain',
          'with empty container',
          'should match url',
        ],
        args: [
          'https://ducKDuckgo.com/?q=search+me+baby',
          '',
          {
            host: '<>duckduckgo.com',
          },
        ],
        result: true,
      },
      {
        name: [
          'without matching type flag',
          'without domain-only flag',
          'case sensitive',
          'with path and matching domain',
          'with any container when unspecified',
          'should match url',
        ],
        args: [
          'https://ducKDuckgo.com/?q=search+me+baby',
          'some container',
          {
            host: 'duckduckgo.com',
          },
        ],
        result: true,
      },
      {
        name: [
          'without matching type flag',
          'without domain-only flag',
          'case sensitive',
          'with path and matching domain',
          'with mismatched container',
          'should not match url',
        ],
        args: [
          'https://ducKDuckgo.com/?q=search+me+baby',
          'some container',
          {
            host: '<other container>duckduckgo.com',
          },
        ],
        result: false,
      },
      {
        name: [
          'without matching type flag',
          'without domain-only flag',
          'case sensitive',
          'with path and matching path',
          'with no container',
          'should not match url',
        ],
        args: [
          'https://gOOgle.com/?q=ducKDuckgo.com',
          undefined,
          {
            host: 'duckduckgo.com',
          },
        ],
        result: false,
      },
      {
        name: [
          'without matching type flag',
          'without domain-only flag',
          'case sensitive',
          'with path and matching path',
          'with matching container',
          'should not match url',
        ],
        args: [
          'https://gOOgle.com/?q=ducKDuckgo.com',
          'some container',
          {
            host: '<some container>duckduckgo.com',
          },
        ],
        result: false,
      },
      {
        name: [
          'without matching type flag',
          'without domain-only flag',
          'case sensitive',
          'with path and matching path',
          'with empty container',
          'should not match url',
        ],
        args: [
          'https://gOOgle.com/?q=ducKDuckgo.com',
          '',
          {
            host: '<>duckduckgo.com',
          },
        ],
        result: false,
      },
      {
        name: [
          'without matching type flag',
          'without domain-only flag',
          'case sensitive',
          'with path and matching path',
          'with any container when unspecified',
          'should not match url',
        ],
        args: [
          'https://gOOgle.com/?q=ducKDuckgo.com',
          'some container',
          {
            host: 'duckduckgo.com',
          },
        ],
        result: false,
      },
      {
        name: [
          'without matching type flag',
          'without domain-only flag',
          'case sensitive',
          'with path and matching path',
          'with mismatched container',
          'should not match url',
        ],
        args: [
          'https://gOOgle.com/?q=ducKDuckgo.com',
          'some container',
          {
            host: '<other container>duckduckgo.com',
          },
        ],
        result: false,
      },

      {
        name: [
          'without matching type flag',
          'without domain-only flag',
          'case sensitive',
          'with path and no match',
          'with no container',
          'should not match url',
        ],
        args: [
          'https://gOOgle.com/?q=yahOO.com',
          undefined,
          {
            host: 'duckduckgo.com',
          },
        ],
        result: false,
      },
      {
        name: [
          'without matching type flag',
          'without domain-only flag',
          'case sensitive',
          'with path and no match',
          'with matching container',
          'should not match url',
        ],
        args: [
          'https://gOOgle.com/?q=yahOO.com',
          'some container',
          {
            host: '<some container>duckduckgo.com',
          },
        ],
        result: false,
      },
      {
        name: [
          'without matching type flag',
          'without domain-only flag',
          'case sensitive',
          'with path and no match',
          'with empty container',
          'should not match url',
        ],
        args: [
          'https://gOOgle.com/?q=yahOO.com',
          '',
          {
            host: '<>duckduckgo.com',
          },
        ],
        result: false,
      },
      {
        name: [
          'without matching type flag',
          'without domain-only flag',
          'case sensitive',
          'with path and no match',
          'with any container when unspecified',
          'should not match url',
        ],
        args: [
          'https://gOOgle.com/?q=yahOO.com',
          'some container',
          {
            host: 'duckduckgo.com',
          },
        ],
        result: false,
      },
      {
        name: [
          'without matching type flag',
          'without domain-only flag',
          'case sensitive',
          'with path and no match',
          'with mismatched container',
          'should not match url',
        ],
        args: [
          'https://gOOgle.com/?q=yahOO.com',
          'some container',
          {
            host: '<other container>duckduckgo.com',
          },
        ],
        result: false,
      },
      {
        name: [
          'without matching type flag',
          'with domain-only flag',
          'case insensitive',
          'without path',
          'with no container',
          'should match url',
        ],
        args: [
          'https://duckduckgo.com',
          undefined,
          {
            host: '{d}duckduckgo.com',
          },
        ],
        result: true,
      },
      {
        name: [
          'without matching type flag',
          'with domain-only flag',
          'case insensitive',
          'without path',
          'with matching container',
          'should match url',
        ],
        args: [
          'https://duckduckgo.com',
          'some container',
          {
            host: '{d}<some container>duckduckgo.com',
          },
        ],
        result: true,
      },
      {
        name: [
          'without matching type flag',
          'with domain-only flag',
          'case insensitive',
          'without path',
          'with empty container',
          'should match url',
        ],
        args: [
          'https://duckduckgo.com',
          '',
          {
            host: '{d}<>duckduckgo.com',
          },
        ],
        result: true,
      },
      {
        name: [
          'without matching type flag',
          'with domain-only flag',
          'case insensitive',
          'without path',
          'with any container when unspecified',
          'should match url',
        ],
        args: [
          'https://duckduckgo.com',
          'some container',
          {
            host: '{d}duckduckgo.com',
          },
        ],
        result: true,
      },
      {
        name: [
          'without matching type flag',
          'with domain-only flag',
          'case insensitive',
          'without path',
          'with mismatched container',
          'should not match url',
        ],
        args: [
          'https://duckduckgo.com',
          'some container',
          {
            host: '{d}<other container>duckduckgo.com',
          },
        ],
        result: false,
      },
      {
        name: [
          'without matching type flag',
          'with domain-only flag',
          'case insensitive',
          'with path and matching domain',
          'with no container',
          'should match url',
        ],
        args: [
          'https://duckduckgo.com/?q=search+me+baby',
          undefined,
          {
            host: '{d}duckduckgo.com',
          },
        ],
        result: true,
      },
      {
        name: [
          'without matching type flag',
          'with domain-only flag',
          'case insensitive',
          'with path and matching domain',
          'with matching container',
          'should match url',
        ],
        args: [
          'https://duckduckgo.com/?q=search+me+baby',
          'some container',
          {
            host: '{d}<some container>duckduckgo.com',
          },
        ],
        result: true,
      },
      {
        name: [
          'without matching type flag',
          'with domain-only flag',
          'case insensitive',
          'with path and matching domain',
          'with empty container',
          'should match url',
        ],
        args: [
          'https://duckduckgo.com/?q=search+me+baby',
          '',
          {
            host: '{d}<>duckduckgo.com',
          },
        ],
        result: true,
      },
      {
        name: [
          'without matching type flag',
          'with domain-only flag',
          'case insensitive',
          'with path and matching domain',
          'with any container when unspecified',
          'should match url',
        ],
        args: [
          'https://duckduckgo.com/?q=search+me+baby',
          'some container',
          {
            host: '{d}duckduckgo.com',
          },
        ],
        result: true,
      },
      {
        name: [
          'without matching type flag',
          'with domain-only flag',
          'case insensitive',
          'with path and matching domain',
          'with mismatched container',
          'should not match url',
        ],
        args: [
          'https://duckduckgo.com/?q=search+me+baby',
          'some container',
          {
            host: '{d}<other container>duckduckgo.com',
          },
        ],
        result: false,
      },
      {
        name: [
          'without matching type flag',
          'with domain-only flag',
          'case insensitive',
          'with path and matching path',
          'with no container',
          'should not match url',
        ],
        args: [
          'https://google.com/?q=duckduckgo.com',
          undefined,
          {
            host: '{d}duckduckgo.com',
          },
        ],
        result: false,
      },
      {
        name: [
          'without matching type flag',
          'with domain-only flag',
          'case insensitive',
          'with path and matching path',
          'with matching container',
          'should not match url',
        ],
        args: [
          'https://google.com/?q=duckduckgo.com',
          'some container',
          {
            host: '{d}<some container>duckduckgo.com',
          },
        ],
        result: false,
      },
      {
        name: [
          'without matching type flag',
          'with domain-only flag',
          'case insensitive',
          'with path and matching path',
          'with empty container',
          'should not match url',
        ],
        args: [
          'https://google.com/?q=duckduckgo.com',
          '',
          {
            host: '{d}<>duckduckgo.com',
          },
        ],
        result: false,
      },
      {
        name: [
          'without matching type flag',
          'with domain-only flag',
          'case insensitive',
          'with path and matching path',
          'with any container when unspecified',
          'should not match url',
        ],
        args: [
          'https://google.com/?q=duckduckgo.com',
          'some container',
          {
            host: '{d}duckduckgo.com',
          },
        ],
        result: false,
      },
      {
        name: [
          'without matching type flag',
          'with domain-only flag',
          'case insensitive',
          'with path and matching path',
          'with mismatched container',
          'should not match url',
        ],
        args: [
          'https://google.com/?q=duckduckgo.com',
          'some container',
          {
            host: '{d}<other container>duckduckgo.com',
          },
        ],
        result: false,
      },

      {
        name: [
          'without matching type flag',
          'with domain-only flag',
          'case insensitive',
          'with path and no match',
          'with no container',
          'should not match url',
        ],
        args: [
          'https://google.com/?q=yahoo.com',
          undefined,
          {
            host: '{d}duckduckgo.com',
          },
        ],
        result: false,
      },
      {
        name: [
          'without matching type flag',
          'with domain-only flag',
          'case insensitive',
          'with path and no match',
          'with matching container',
          'should not match url',
        ],
        args: [
          'https://google.com/?q=yahoo.com',
          'some container',
          {
            host: '{d}<some container>duckduckgo.com',
          },
        ],
        result: false,
      },
      {
        name: [
          'without matching type flag',
          'with domain-only flag',
          'case insensitive',
          'with path and no match',
          'with empty container',
          'should not match url',
        ],
        args: [
          'https://google.com/?q=yahoo.com',
          '',
          {
            host: '{d}<>duckduckgo.com',
          },
        ],
        result: false,
      },
      {
        name: [
          'without matching type flag',
          'with domain-only flag',
          'case insensitive',
          'with path and no match',
          'with any container when unspecified',
          'should not match url',
        ],
        args: [
          'https://google.com/?q=yahoo.com',
          'some container',
          {
            host: '{d}duckduckgo.com',
          },
        ],
        result: false,
      },
      {
        name: [
          'without matching type flag',
          'with domain-only flag',
          'case insensitive',
          'with path and no match',
          'with mismatched container',
          'should not match url',
        ],
        args: [
          'https://google.com/?q=yahoo.com',
          'some container',
          {
            host: '{d}<other container>duckduckgo.com',
          },
        ],
        result: false,
      },
      {
        name: [
          'without matching type flag',
          'with domain-only flag',
          'case sensitive',
          'without path',
          'with no container',
          'should match url',
        ],
        args: [
          'https://ducKDuckgo.com',
          undefined,
          {
            host: '{d}duckduckgo.com',
          },
        ],
        result: true,
      },
      {
        name: [
          'without matching type flag',
          'with domain-only flag',
          'case sensitive',
          'without path',
          'with matching container',
          'should match url',
        ],
        args: [
          'https://ducKDuckgo.com',
          'some container',
          {
            host: '{d}<some container>duckduckgo.com',
          },
        ],
        result: true,
      },
      {
        name: [
          'without matching type flag',
          'with domain-only flag',
          'case sensitive',
          'without path',
          'with empty container',
          'should match url',
        ],
        args: [
          'https://ducKDuckgo.com',
          '',
          {
            host: '{d}<>duckduckgo.com',
          },
        ],
        result: true,
      },
      {
        name: [
          'without matching type flag',
          'with domain-only flag',
          'case sensitive',
          'without path',
          'with any container when unspecified',
          'should match url',
        ],
        args: [
          'https://ducKDuckgo.com',
          'some container',
          {
            host: '{d}duckduckgo.com',
          },
        ],
        result: true,
      },
      {
        name: [
          'without matching type flag',
          'with domain-only flag',
          'case sensitive',
          'without path',
          'with mismatched container',
          'should not match url',
        ],
        args: [
          'https://ducKDuckgo.com',
          'some container',
          {
            host: '{d}<other container>duckduckgo.com',
          },
        ],
        result: false,
      },
      {
        name: [
          'without matching type flag',
          'with domain-only flag',
          'case sensitive',
          'with path and matching domain',
          'with no container',
          'should match url',
        ],
        args: [
          'https://ducKDuckgo.com/?q=search+me+baby',
          undefined,
          {
            host: '{d}duckduckgo.com',
          },
        ],
        result: true,
      },
      {
        name: [
          'without matching type flag',
          'with domain-only flag',
          'case sensitive',
          'with path and matching domain',
          'with matching container',
          'should match url',
        ],
        args: [
          'https://ducKDuckgo.com/?q=search+me+baby',
          'some container',
          {
            host: '{d}<some container>duckduckgo.com',
          },
        ],
        result: true,
      },
      {
        name: [
          'without matching type flag',
          'with domain-only flag',
          'case sensitive',
          'with path and matching domain',
          'with empty container',
          'should match url',
        ],
        args: [
          'https://ducKDuckgo.com/?q=search+me+baby',
          '',
          {
            host: '{d}<>duckduckgo.com',
          },
        ],
        result: true,
      },
      {
        name: [
          'without matching type flag',
          'with domain-only flag',
          'case sensitive',
          'with path and matching domain',
          'with any container when unspecified',
          'should match url',
        ],
        args: [
          'https://ducKDuckgo.com/?q=search+me+baby',
          'some container',
          {
            host: '{d}duckduckgo.com',
          },
        ],
        result: true,
      },
      {
        name: [
          'without matching type flag',
          'with domain-only flag',
          'case sensitive',
          'with path and matching domain',
          'with mismatched container',
          'should not match url',
        ],
        args: [
          'https://ducKDuckgo.com/?q=search+me+baby',
          'some container',
          {
            host: '{d}<other container>duckduckgo.com',
          },
        ],
        result: false,
      },
      {
        name: [
          'without matching type flag',
          'with domain-only flag',
          'case sensitive',
          'with path and matching path',
          'with no container',
          'should not match url',
        ],
        args: [
          'https://gOOgle.com/?q=ducKDuckgo.com',
          undefined,
          {
            host: '{d}duckduckgo.com',
          },
        ],
        result: false,
      },
      {
        name: [
          'without matching type flag',
          'with domain-only flag',
          'case sensitive',
          'with path and matching path',
          'with matching container',
          'should not match url',
        ],
        args: [
          'https://gOOgle.com/?q=ducKDuckgo.com',
          'some container',
          {
            host: '{d}<some container>duckduckgo.com',
          },
        ],
        result: false,
      },
      {
        name: [
          'without matching type flag',
          'with domain-only flag',
          'case sensitive',
          'with path and matching path',
          'with empty container',
          'should not match url',
        ],
        args: [
          'https://gOOgle.com/?q=ducKDuckgo.com',
          '',
          {
            host: '{d}<>duckduckgo.com',
          },
        ],
        result: false,
      },
      {
        name: [
          'without matching type flag',
          'with domain-only flag',
          'case sensitive',
          'with path and matching path',
          'with any container when unspecified',
          'should not match url',
        ],
        args: [
          'https://gOOgle.com/?q=ducKDuckgo.com',
          'some container',
          {
            host: '{d}duckduckgo.com',
          },
        ],
        result: false,
      },
      {
        name: [
          'without matching type flag',
          'with domain-only flag',
          'case sensitive',
          'with path and matching path',
          'with mismatched container',
          'should not match url',
        ],
        args: [
          'https://gOOgle.com/?q=ducKDuckgo.com',
          'some container',
          {
            host: '{d}<other container>duckduckgo.com',
          },
        ],
        result: false,
      },

      {
        name: [
          'without matching type flag',
          'with domain-only flag',
          'case sensitive',
          'with path and no match',
          'with no container',
          'should not match url',
        ],
        args: [
          'https://gOOgle.com/?q=yahOO.com',
          undefined,
          {
            host: '{d}duckduckgo.com',
          },
        ],
        result: false,
      },
      {
        name: [
          'without matching type flag',
          'with domain-only flag',
          'case sensitive',
          'with path and no match',
          'with matching container',
          'should not match url',
        ],
        args: [
          'https://gOOgle.com/?q=yahOO.com',
          'some container',
          {
            host: '{d}<some container>duckduckgo.com',
          },
        ],
        result: false,
      },
      {
        name: [
          'without matching type flag',
          'with domain-only flag',
          'case sensitive',
          'with path and no match',
          'with empty container',
          'should not match url',
        ],
        args: [
          'https://gOOgle.com/?q=yahOO.com',
          '',
          {
            host: '{d}<>duckduckgo.com',
          },
        ],
        result: false,
      },
      {
        name: [
          'without matching type flag',
          'with domain-only flag',
          'case sensitive',
          'with path and no match',
          'with any container when unspecified',
          'should not match url',
        ],
        args: [
          'https://gOOgle.com/?q=yahOO.com',
          'some container',
          {
            host: '{d}duckduckgo.com',
          },
        ],
        result: false,
      },
      {
        name: [
          'without matching type flag',
          'with domain-only flag',
          'case sensitive',
          'with path and no match',
          'with mismatched container',
          'should not match url',
        ],
        args: [
          'https://gOOgle.com/?q=yahOO.com',
          'some container',
          {
            host: '{d}<other container>duckduckgo.com',
          },
        ],
        result: false,
      },
      {
        name: [
          'with glob type flag',
          'without domain-only flag',
          'case insensitive',
          'without path',
          'with no container',
          'should match url',
        ],
        args: [
          'https://duckduckgo.com',
          undefined,
          {
            host: '{g}duckduckgo.com',
          },
        ],
        result: true,
      },
      {
        name: [
          'with glob type flag',
          'without domain-only flag',
          'case insensitive',
          'without path',
          'with matching container',
          'should match url',
        ],
        args: [
          'https://duckduckgo.com',
          'some container',
          {
            host: '{g}<some container>duckduckgo.com',
          },
        ],
        result: true,
      },
      {
        name: [
          'with glob type flag',
          'without domain-only flag',
          'case insensitive',
          'without path',
          'with empty container',
          'should match url',
        ],
        args: [
          'https://duckduckgo.com',
          '',
          {
            host: '{g}<>duckduckgo.com',
          },
        ],
        result: true,
      },
      {
        name: [
          'with glob type flag',
          'without domain-only flag',
          'case insensitive',
          'without path',
          'with any container when unspecified',
          'should match url',
        ],
        args: [
          'https://duckduckgo.com',
          'some container',
          {
            host: '{g}duckduckgo.com',
          },
        ],
        result: true,
      },
      {
        name: [
          'with glob type flag',
          'without domain-only flag',
          'case insensitive',
          'without path',
          'with mismatched container',
          'should not match url',
        ],
        args: [
          'https://duckduckgo.com',
          'some container',
          {
            host: '{g}<other container>duckduckgo.com',
          },
        ],
        result: false,
      },
      {
        name: [
          'with glob type flag',
          'without domain-only flag',
          'case insensitive',
          'with path and matching domain',
          'with no container',
          'should match url',
        ],
        args: [
          'https://duckduckgo.com/?q=search+me+baby',
          undefined,
          {
            host: '{g}duckduckgo.com',
          },
        ],
        result: true,
      },
      {
        name: [
          'with glob type flag',
          'without domain-only flag',
          'case insensitive',
          'with path and matching domain',
          'with matching container',
          'should match url',
        ],
        args: [
          'https://duckduckgo.com/?q=search+me+baby',
          'some container',
          {
            host: '{g}<some container>duckduckgo.com',
          },
        ],
        result: true,
      },
      {
        name: [
          'with glob type flag',
          'without domain-only flag',
          'case insensitive',
          'with path and matching domain',
          'with empty container',
          'should match url',
        ],
        args: [
          'https://duckduckgo.com/?q=search+me+baby',
          '',
          {
            host: '{g}<>duckduckgo.com',
          },
        ],
        result: true,
      },
      {
        name: [
          'with glob type flag',
          'without domain-only flag',
          'case insensitive',
          'with path and matching domain',
          'with any container when unspecified',
          'should match url',
        ],
        args: [
          'https://duckduckgo.com/?q=search+me+baby',
          'some container',
          {
            host: '{g}duckduckgo.com',
          },
        ],
        result: true,
      },
      {
        name: [
          'with glob type flag',
          'without domain-only flag',
          'case insensitive',
          'with path and matching domain',
          'with mismatched container',
          'should not match url',
        ],
        args: [
          'https://duckduckgo.com/?q=search+me+baby',
          'some container',
          {
            host: '{g}<other container>duckduckgo.com',
          },
        ],
        result: false,
      },
      {
        name: [
          'with glob type flag',
          'without domain-only flag',
          'case insensitive',
          'with path and matching path',
          'with no container',
          'should match url',
        ],
        args: [
          'https://google.com/?q=duckduckgo.com',
          undefined,
          {
            host: '{g}duckduckgo.com',
          },
        ],
        result: true,
      },
      {
        name: [
          'with glob type flag',
          'without domain-only flag',
          'case insensitive',
          'with path and matching path',
          'with matching container',
          'should match url',
        ],
        args: [
          'https://google.com/?q=duckduckgo.com',
          'some container',
          {
            host: '{g}<some container>duckduckgo.com',
          },
        ],
        result: true,
      },
      {
        name: [
          'with glob type flag',
          'without domain-only flag',
          'case insensitive',
          'with path and matching path',
          'with empty container',
          'should match url',
        ],
        args: [
          'https://google.com/?q=duckduckgo.com',
          '',
          {
            host: '{g}<>duckduckgo.com',
          },
        ],
        result: true,
      },
      {
        name: [
          'with glob type flag',
          'without domain-only flag',
          'case insensitive',
          'with path and matching path',
          'with any container when unspecified',
          'should match url',
        ],
        args: [
          'https://google.com/?q=duckduckgo.com',
          'some container',
          {
            host: '{g}duckduckgo.com',
          },
        ],
        result: true,
      },
      {
        name: [
          'with glob type flag',
          'without domain-only flag',
          'case insensitive',
          'with path and matching path',
          'with mismatched container',
          'should not match url',
        ],
        args: [
          'https://google.com/?q=duckduckgo.com',
          'some container',
          {
            host: '{g}<other container>duckduckgo.com',
          },
        ],
        result: false,
      },

      {
        name: [
          'with glob type flag',
          'without domain-only flag',
          'case insensitive',
          'with path and no match',
          'with no container',
          'should not match url',
        ],
        args: [
          'https://google.com/?q=yahoo.com',
          undefined,
          {
            host: '{g}duckduckgo.com',
          },
        ],
        result: false,
      },
      {
        name: [
          'with glob type flag',
          'without domain-only flag',
          'case insensitive',
          'with path and no match',
          'with matching container',
          'should not match url',
        ],
        args: [
          'https://google.com/?q=yahoo.com',
          'some container',
          {
            host: '{g}<some container>duckduckgo.com',
          },
        ],
        result: false,
      },
      {
        name: [
          'with glob type flag',
          'without domain-only flag',
          'case insensitive',
          'with path and no match',
          'with empty container',
          'should not match url',
        ],
        args: [
          'https://google.com/?q=yahoo.com',
          '',
          {
            host: '{g}<>duckduckgo.com',
          },
        ],
        result: false,
      },
      {
        name: [
          'with glob type flag',
          'without domain-only flag',
          'case insensitive',
          'with path and no match',
          'with any container when unspecified',
          'should not match url',
        ],
        args: [
          'https://google.com/?q=yahoo.com',
          'some container',
          {
            host: '{g}duckduckgo.com',
          },
        ],
        result: false,
      },
      {
        name: [
          'with glob type flag',
          'without domain-only flag',
          'case insensitive',
          'with path and no match',
          'with mismatched container',
          'should not match url',
        ],
        args: [
          'https://google.com/?q=yahoo.com',
          'some container',
          {
            host: '{g}<other container>duckduckgo.com',
          },
        ],
        result: false,
      },
      {
        name: [
          'with glob type flag',
          'without domain-only flag',
          'case sensitive',
          'without path',
          'with no container',
          'should match url',
        ],
        args: [
          'https://ducKDuckgo.com',
          undefined,
          {
            host: '{g}duckduckgo.com',
          },
        ],
        result: true,
      },
      {
        name: [
          'with glob type flag',
          'without domain-only flag',
          'case sensitive',
          'without path',
          'with matching container',
          'should match url',
        ],
        args: [
          'https://ducKDuckgo.com',
          'some container',
          {
            host: '{g}<some container>duckduckgo.com',
          },
        ],
        result: true,
      },
      {
        name: [
          'with glob type flag',
          'without domain-only flag',
          'case sensitive',
          'without path',
          'with empty container',
          'should match url',
        ],
        args: [
          'https://ducKDuckgo.com',
          '',
          {
            host: '{g}<>duckduckgo.com',
          },
        ],
        result: true,
      },
      {
        name: [
          'with glob type flag',
          'without domain-only flag',
          'case sensitive',
          'without path',
          'with any container when unspecified',
          'should match url',
        ],
        args: [
          'https://ducKDuckgo.com',
          'some container',
          {
            host: '{g}duckduckgo.com',
          },
        ],
        result: true,
      },
      {
        name: [
          'with glob type flag',
          'without domain-only flag',
          'case sensitive',
          'without path',
          'with mismatched container',
          'should not match url',
        ],
        args: [
          'https://ducKDuckgo.com',
          'some container',
          {
            host: '{g}<other container>duckduckgo.com',
          },
        ],
        result: false,
      },
      {
        name: [
          'with glob type flag',
          'without domain-only flag',
          'case sensitive',
          'with path and matching domain',
          'with no container',
          'should match url',
        ],
        args: [
          'https://ducKDuckgo.com/?q=search+me+baby',
          undefined,
          {
            host: '{g}duckduckgo.com',
          },
        ],
        result: true,
      },
      {
        name: [
          'with glob type flag',
          'without domain-only flag',
          'case sensitive',
          'with path and matching domain',
          'with matching container',
          'should match url',
        ],
        args: [
          'https://ducKDuckgo.com/?q=search+me+baby',
          'some container',
          {
            host: '{g}<some container>duckduckgo.com',
          },
        ],
        result: true,
      },
      {
        name: [
          'with glob type flag',
          'without domain-only flag',
          'case sensitive',
          'with path and matching domain',
          'with empty container',
          'should match url',
        ],
        args: [
          'https://ducKDuckgo.com/?q=search+me+baby',
          '',
          {
            host: '{g}<>duckduckgo.com',
          },
        ],
        result: true,
      },
      {
        name: [
          'with glob type flag',
          'without domain-only flag',
          'case sensitive',
          'with path and matching domain',
          'with any container when unspecified',
          'should match url',
        ],
        args: [
          'https://ducKDuckgo.com/?q=search+me+baby',
          'some container',
          {
            host: '{g}duckduckgo.com',
          },
        ],
        result: true,
      },
      {
        name: [
          'with glob type flag',
          'without domain-only flag',
          'case sensitive',
          'with path and matching domain',
          'with mismatched container',
          'should not match url',
        ],
        args: [
          'https://ducKDuckgo.com/?q=search+me+baby',
          'some container',
          {
            host: '{g}<other container>duckduckgo.com',
          },
        ],
        result: false,
      },
      {
        name: [
          'with glob type flag',
          'without domain-only flag',
          'case sensitive',
          'with path and matching path',
          'with no container',
          'should not match url',
        ],
        args: [
          'https://gOOgle.com/?q=ducKDuckgo.com',
          undefined,
          {
            host: '{g}duckduckgo.com',
          },
        ],
        result: true,
      },
      {
        name: [
          'with glob type flag',
          'without domain-only flag',
          'case sensitive',
          'with path and matching path',
          'with matching container',
          'should match url',
        ],
        args: [
          'https://gOOgle.com/?q=ducKDuckgo.com',
          'some container',
          {
            host: '{g}<some container>duckduckgo.com',
          },
        ],
        result: true,
      },
      {
        name: [
          'with glob type flag',
          'without domain-only flag',
          'case sensitive',
          'with path and matching path',
          'with empty container',
          'should match url',
        ],
        args: [
          'https://gOOgle.com/?q=ducKDuckgo.com',
          '',
          {
            host: '{g}<>duckduckgo.com',
          },
        ],
        result: true,
      },
      {
        name: [
          'with glob type flag',
          'without domain-only flag',
          'case sensitive',
          'with path and matching path',
          'with any container when unspecified',
          'should match url',
        ],
        args: [
          'https://gOOgle.com/?q=ducKDuckgo.com',
          'some container',
          {
            host: '{g}duckduckgo.com',
          },
        ],
        result: true,
      },
      {
        name: [
          'with glob type flag',
          'without domain-only flag',
          'case sensitive',
          'with path and matching path',
          'with mismatched container',
          'should not match url',
        ],
        args: [
          'https://gOOgle.com/?q=ducKDuckgo.com',
          'some container',
          {
            host: '{g}<other container>duckduckgo.com',
          },
        ],
        result: false,
      },

      {
        name: [
          'with glob type flag',
          'without domain-only flag',
          'case sensitive',
          'with path and no match',
          'with no container',
          'should not match url',
        ],
        args: [
          'https://gOOgle.com/?q=yahOO.com',
          undefined,
          {
            host: '{g}duckduckgo.com',
          },
        ],
        result: false,
      },
      {
        name: [
          'with glob type flag',
          'without domain-only flag',
          'case sensitive',
          'with path and no match',
          'with matching container',
          'should not match url',
        ],
        args: [
          'https://gOOgle.com/?q=yahOO.com',
          'some container',
          {
            host: '{g}<some container>duckduckgo.com',
          },
        ],
        result: false,
      },
      {
        name: [
          'with glob type flag',
          'without domain-only flag',
          'case sensitive',
          'with path and no match',
          'with empty container',
          'should not match url',
        ],
        args: [
          'https://gOOgle.com/?q=yahOO.com',
          '',
          {
            host: '{g}<>duckduckgo.com',
          },
        ],
        result: false,
      },
      {
        name: [
          'with glob type flag',
          'without domain-only flag',
          'case sensitive',
          'with path and no match',
          'with any container when unspecified',
          'should not match url',
        ],
        args: [
          'https://gOOgle.com/?q=yahOO.com',
          'some container',
          {
            host: '{g}duckduckgo.com',
          },
        ],
        result: false,
      },
      {
        name: [
          'with glob type flag',
          'without domain-only flag',
          'case sensitive',
          'with path and no match',
          'with mismatched container',
          'should not match url',
        ],
        args: [
          'https://gOOgle.com/?q=yahOO.com',
          'some container',
          {
            host: '{g}<other container>duckduckgo.com',
          },
        ],
        result: false,
      },
      {
        name: [
          'with glob type flag',
          'with domain-only flag',
          'case insensitive',
          'without path',
          'with no container',
          'should match url',
        ],
        args: [
          'https://duckduckgo.com',
          undefined,
          {
            host: '{gd}duckduckgo.com',
          },
        ],
        result: true,
      },
      {
        name: [
          'with glob type flag',
          'with domain-only flag',
          'case insensitive',
          'without path',
          'with matching container',
          'should match url',
        ],
        args: [
          'https://duckduckgo.com',
          'some container',
          {
            host: '{gd}<some container>duckduckgo.com',
          },
        ],
        result: true,
      },
      {
        name: [
          'with glob type flag',
          'with domain-only flag',
          'case insensitive',
          'without path',
          'with empty container',
          'should match url',
        ],
        args: [
          'https://duckduckgo.com',
          '',
          {
            host: '{gd}<>duckduckgo.com',
          },
        ],
        result: true,
      },
      {
        name: [
          'with glob type flag',
          'with domain-only flag',
          'case insensitive',
          'without path',
          'with any container when unspecified',
          'should match url',
        ],
        args: [
          'https://duckduckgo.com',
          'some container',
          {
            host: '{gd}duckduckgo.com',
          },
        ],
        result: true,
      },
      {
        name: [
          'with glob type flag',
          'with domain-only flag',
          'case insensitive',
          'without path',
          'with mismatched container',
          'should not match url',
        ],
        args: [
          'https://duckduckgo.com',
          'some container',
          {
            host: '{gd}<other container>duckduckgo.com',
          },
        ],
        result: false,
      },
      {
        name: [
          'with glob type flag',
          'with domain-only flag',
          'case insensitive',
          'with path and matching domain',
          'with no container',
          'should match url',
        ],
        args: [
          'https://duckduckgo.com/?q=search+me+baby',
          undefined,
          {
            host: '{gd}duckduckgo.com',
          },
        ],
        result: true,
      },
      {
        name: [
          'with glob type flag',
          'with domain-only flag',
          'case insensitive',
          'with path and matching domain',
          'with matching container',
          'should match url',
        ],
        args: [
          'https://duckduckgo.com/?q=search+me+baby',
          'some container',
          {
            host: '{gd}<some container>duckduckgo.com',
          },
        ],
        result: true,
      },
      {
        name: [
          'with glob type flag',
          'with domain-only flag',
          'case insensitive',
          'with path and matching domain',
          'with empty container',
          'should match url',
        ],
        args: [
          'https://duckduckgo.com/?q=search+me+baby',
          '',
          {
            host: '{gd}<>duckduckgo.com',
          },
        ],
        result: true,
      },
      {
        name: [
          'with glob type flag',
          'with domain-only flag',
          'case insensitive',
          'with path and matching domain',
          'with any container when unspecified',
          'should match url',
        ],
        args: [
          'https://duckduckgo.com/?q=search+me+baby',
          'some container',
          {
            host: '{gd}duckduckgo.com',
          },
        ],
        result: true,
      },
      {
        name: [
          'with glob type flag',
          'with domain-only flag',
          'case insensitive',
          'with path and matching domain',
          'with mismatched container',
          'should not match url',
        ],
        args: [
          'https://duckduckgo.com/?q=search+me+baby',
          'some container',
          {
            host: '{gd}<other container>duckduckgo.com',
          },
        ],
        result: false,
      },
      {
        name: [
          'with glob type flag',
          'with domain-only flag',
          'case insensitive',
          'with path and matching path',
          'with no container',
          'should not match url',
        ],
        args: [
          'https://google.com/?q=duckduckgo.com',
          undefined,
          {
            host: '{gd}duckduckgo.com',
          },
        ],
        result: false,
      },
      {
        name: [
          'with glob type flag',
          'with domain-only flag',
          'case insensitive',
          'with path and matching path',
          'with matching container',
          'should not match url',
        ],
        args: [
          'https://google.com/?q=duckduckgo.com',
          'some container',
          {
            host: '{gd}<some container>duckduckgo.com',
          },
        ],
        result: false,
      },
      {
        name: [
          'with glob type flag',
          'with domain-only flag',
          'case insensitive',
          'with path and matching path',
          'with empty container',
          'should not match url',
        ],
        args: [
          'https://google.com/?q=duckduckgo.com',
          '',
          {
            host: '{gd}<>duckduckgo.com',
          },
        ],
        result: false,
      },
      {
        name: [
          'with glob type flag',
          'with domain-only flag',
          'case insensitive',
          'with path and matching path',
          'with any container when unspecified',
          'should not match url',
        ],
        args: [
          'https://google.com/?q=duckduckgo.com',
          'some container',
          {
            host: '{gd}duckduckgo.com',
          },
        ],
        result: false,
      },
      {
        name: [
          'with glob type flag',
          'with domain-only flag',
          'case insensitive',
          'with path and matching path',
          'with mismatched container',
          'should not match url',
        ],
        args: [
          'https://google.com/?q=duckduckgo.com',
          'some container',
          {
            host: '{gd}<other container>duckduckgo.com',
          },
        ],
        result: false,
      },
      {
        name: [
          'with glob type flag',
          'with domain-only flag',
          'case insensitive',
          'with path and no match',
          'with no container',
          'should not match url',
        ],
        args: [
          'https://google.com/?q=yahoo.com',
          undefined,
          {
            host: '{gd}duckduckgo.com',
          },
        ],
        result: false,
      },
      {
        name: [
          'with glob type flag',
          'with domain-only flag',
          'case insensitive',
          'with path and no match',
          'with matching container',
          'should not match url',
        ],
        args: [
          'https://google.com/?q=yahoo.com',
          'some container',
          {
            host: '{gd}<some container>duckduckgo.com',
          },
        ],
        result: false,
      },
      {
        name: [
          'with glob type flag',
          'with domain-only flag',
          'case insensitive',
          'with path and no match',
          'with empty container',
          'should not match url',
        ],
        args: [
          'https://google.com/?q=yahoo.com',
          '',
          {
            host: '{gd}<>duckduckgo.com',
          },
        ],
        result: false,
      },
      {
        name: [
          'with glob type flag',
          'with domain-only flag',
          'case insensitive',
          'with path and no match',
          'with any container when unspecified',
          'should not match url',
        ],
        args: [
          'https://google.com/?q=yahoo.com',
          'some container',
          {
            host: '{gd}duckduckgo.com',
          },
        ],
        result: false,
      },
      {
        name: [
          'with glob type flag',
          'with domain-only flag',
          'case insensitive',
          'with path and no match',
          'with mismatched container',
          'should not match url',
        ],
        args: [
          'https://google.com/?q=yahoo.com',
          'some container',
          {
            host: '{gd}<other container>duckduckgo.com',
          },
        ],
        result: false,
      },
      {
        name: [
          'with glob type flag',
          'with domain-only flag',
          'case sensitive',
          'without path',
          'with no container',
          'should match url',
        ],
        args: [
          'https://ducKDuckgo.com',
          undefined,
          {
            host: '{gd}duckduckgo.com',
          },
        ],
        result: true,
      },
      {
        name: [
          'with glob type flag',
          'with domain-only flag',
          'case sensitive',
          'without path',
          'with matching container',
          'should match url',
        ],
        args: [
          'https://ducKDuckgo.com',
          'some container',
          {
            host: '{gd}<some container>duckduckgo.com',
          },
        ],
        result: true,
      },
      {
        name: [
          'with glob type flag',
          'with domain-only flag',
          'case sensitive',
          'without path',
          'with empty container',
          'should match url',
        ],
        args: [
          'https://ducKDuckgo.com',
          '',
          {
            host: '{gd}<>duckduckgo.com',
          },
        ],
        result: true,
      },
      {
        name: [
          'with glob type flag',
          'with domain-only flag',
          'case sensitive',
          'without path',
          'with any container when unspecified',
          'should match url',
        ],
        args: [
          'https://ducKDuckgo.com',
          'some container',
          {
            host: '{gd}duckduckgo.com',
          },
        ],
        result: true,
      },
      {
        name: [
          'with glob type flag',
          'with domain-only flag',
          'case sensitive',
          'without path',
          'with mismatched container',
          'should not match url',
        ],
        args: [
          'https://ducKDuckgo.com',
          'some container',
          {
            host: '{gd}<other container>duckduckgo.com',
          },
        ],
        result: false,
      },
      {
        name: [
          'with glob type flag',
          'with domain-only flag',
          'case sensitive',
          'with path and matching domain',
          'with no container',
          'should match url',
        ],
        args: [
          'https://ducKDuckgo.com/?q=search+me+baby',
          undefined,
          {
            host: '{gd}duckduckgo.com',
          },
        ],
        result: true,
      },
      {
        name: [
          'with glob type flag',
          'with domain-only flag',
          'case sensitive',
          'with path and matching domain',
          'with matching container',
          'should match url',
        ],
        args: [
          'https://ducKDuckgo.com/?q=search+me+baby',
          'some container',
          {
            host: '{gd}<some container>duckduckgo.com',
          },
        ],
        result: true,
      },
      {
        name: [
          'with glob type flag',
          'with domain-only flag',
          'case sensitive',
          'with path and matching domain',
          'with empty container',
          'should match url',
        ],
        args: [
          'https://ducKDuckgo.com/?q=search+me+baby',
          '',
          {
            host: '{gd}<>duckduckgo.com',
          },
        ],
        result: true,
      },
      {
        name: [
          'with glob type flag',
          'with domain-only flag',
          'case sensitive',
          'with path and matching domain',
          'with any container when unspecified',
          'should match url',
        ],
        args: [
          'https://ducKDuckgo.com/?q=search+me+baby',
          'some container',
          {
            host: '{gd}duckduckgo.com',
          },
        ],
        result: true,
      },
      {
        name: [
          'with glob type flag',
          'with domain-only flag',
          'case sensitive',
          'with path and matching domain',
          'with mismatched container',
          'should not match url',
        ],
        args: [
          'https://ducKDuckgo.com/?q=search+me+baby',
          'some container',
          {
            host: '{gd}<other container>duckduckgo.com',
          },
        ],
        result: false,
      },
      {
        name: [
          'with glob type flag',
          'with domain-only flag',
          'case sensitive',
          'with path and matching path',
          'with no container',
          'should not match url',
        ],
        args: [
          'https://gOOgle.com/?q=ducKDuckgo.com',
          undefined,
          {
            host: '{gd}duckduckgo.com',
          },
        ],
        result: false,
      },
      {
        name: [
          'with glob type flag',
          'with domain-only flag',
          'case sensitive',
          'with path and matching path',
          'with matching container',
          'should not match url',
        ],
        args: [
          'https://gOOgle.com/?q=ducKDuckgo.com',
          'some container',
          {
            host: '{gd}<some container>duckduckgo.com',
          },
        ],
        result: false,
      },
      {
        name: [
          'with glob type flag',
          'with domain-only flag',
          'case sensitive',
          'with path and matching path',
          'with empty container',
          'should not match url',
        ],
        args: [
          'https://gOOgle.com/?q=ducKDuckgo.com',
          '',
          {
            host: '{gd}<>duckduckgo.com',
          },
        ],
        result: false,
      },
      {
        name: [
          'with glob type flag',
          'with domain-only flag',
          'case sensitive',
          'with path and matching path',
          'with any container when unspecified',
          'should not match url',
        ],
        args: [
          'https://gOOgle.com/?q=ducKDuckgo.com',
          'some container',
          {
            host: '{gd}duckduckgo.com',
          },
        ],
        result: false,
      },
      {
        name: [
          'with glob type flag',
          'with domain-only flag',
          'case sensitive',
          'with path and matching path',
          'with mismatched container',
          'should not match url',
        ],
        args: [
          'https://gOOgle.com/?q=ducKDuckgo.com',
          'some container',
          {
            host: '{gd}<other container>duckduckgo.com',
          },
        ],
        result: false,
      },
      {
        name: [
          'with glob type flag',
          'with domain-only flag',
          'case sensitive',
          'with path and no match',
          'with no container',
          'should not match url',
        ],
        args: [
          'https://gOOgle.com/?q=yahOO.com',
          undefined,
          {
            host: '{gd}duckduckgo.com',
          },
        ],
        result: false,
      },
      {
        name: [
          'with glob type flag',
          'with domain-only flag',
          'case sensitive',
          'with path and no match',
          'with matching container',
          'should not match url',
        ],
        args: [
          'https://gOOgle.com/?q=yahOO.com',
          'some container',
          {
            host: '{gd}<some container>duckduckgo.com',
          },
        ],
        result: false,
      },
      {
        name: [
          'with glob type flag',
          'with domain-only flag',
          'case sensitive',
          'with path and no match',
          'with empty container',
          'should not match url',
        ],
        args: [
          'https://gOOgle.com/?q=yahOO.com',
          '',
          {
            host: '{gd}<>duckduckgo.com',
          },
        ],
        result: false,
      },
      {
        name: [
          'with glob type flag',
          'with domain-only flag',
          'case sensitive',
          'with path and no match',
          'with any container when unspecified',
          'should not match url',
        ],
        args: [
          'https://gOOgle.com/?q=yahOO.com',
          'some container',
          {
            host: '{gd}duckduckgo.com',
          },
        ],
        result: false,
      },
      {
        name: [
          'with glob type flag',
          'with domain-only flag',
          'case sensitive',
          'with path and no match',
          'with mismatched container',
          'should not match url',
        ],
        args: [
          'https://gOOgle.com/?q=yahOO.com',
          'some container',
          {
            host: '{gd}<other container>duckduckgo.com',
          },
        ],
        result: false,
      },
      {
        name: [
          'with regex type flag',
          'without domain-only flag',
          'case insensitive',
          'without path',
          'with no container',
          'should match url',
        ],
        args: [
          'https://duckduckgo.com',
          undefined,
          {
            host: '{r}duckduckgo.com',
          },
        ],
        result: true,
      },
      {
        name: [
          'with regex type flag',
          'without domain-only flag',
          'case insensitive',
          'without path',
          'with matching container',
          'should match url',
        ],
        args: [
          'https://duckduckgo.com',
          'some container',
          {
            host: '{r}<some container>duckduckgo.com',
          },
        ],
        result: true,
      },
      {
        name: [
          'with regex type flag',
          'without domain-only flag',
          'case insensitive',
          'without path',
          'with empty container',
          'should match url',
        ],
        args: [
          'https://duckduckgo.com',
          '',
          {
            host: '{r}<>duckduckgo.com',
          },
        ],
        result: true,
      },
      {
        name: [
          'with regex type flag',
          'without domain-only flag',
          'case insensitive',
          'without path',
          'with any container when unspecified',
          'should match url',
        ],
        args: [
          'https://duckduckgo.com',
          'some container',
          {
            host: '{r}duckduckgo.com',
          },
        ],
        result: true,
      },
      {
        name: [
          'with regex type flag',
          'without domain-only flag',
          'case insensitive',
          'without path',
          'with mismatched container',
          'should not match url',
        ],
        args: [
          'https://duckduckgo.com',
          'some container',
          {
            host: '{r}<other container>duckduckgo.com',
          },
        ],
        result: false,
      },
      {
        name: [
          'with regex type flag',
          'without domain-only flag',
          'case insensitive',
          'with path and matching domain',
          'with no container',
          'should match url',
        ],
        args: [
          'https://duckduckgo.com/?q=search+me+baby',
          undefined,
          {
            host: '{r}duckduckgo.com',
          },
        ],
        result: true,
      },
      {
        name: [
          'with regex type flag',
          'without domain-only flag',
          'case insensitive',
          'with path and matching domain',
          'with matching container',
          'should match url',
        ],
        args: [
          'https://duckduckgo.com/?q=search+me+baby',
          'some container',
          {
            host: '{r}<some container>duckduckgo.com',
          },
        ],
        result: true,
      },
      {
        name: [
          'with regex type flag',
          'without domain-only flag',
          'case insensitive',
          'with path and matching domain',
          'with empty container',
          'should match url',
        ],
        args: [
          'https://duckduckgo.com/?q=search+me+baby',
          '',
          {
            host: '{r}<>duckduckgo.com',
          },
        ],
        result: true,
      },
      {
        name: [
          'with regex type flag',
          'without domain-only flag',
          'case insensitive',
          'with path and matching domain',
          'with any container when unspecified',
          'should match url',
        ],
        args: [
          'https://duckduckgo.com/?q=search+me+baby',
          'some container',
          {
            host: '{r}duckduckgo.com',
          },
        ],
        result: true,
      },
      {
        name: [
          'with regex type flag',
          'without domain-only flag',
          'case insensitive',
          'with path and matching domain',
          'with mismatched container',
          'should not match url',
        ],
        args: [
          'https://duckduckgo.com/?q=search+me+baby',
          'some container',
          {
            host: '{r}<other container>duckduckgo.com',
          },
        ],
        result: false,
      },
      {
        name: [
          'with regex type flag',
          'without domain-only flag',
          'case insensitive',
          'with path and matching path',
          'with no container',
          'should match url',
        ],
        args: [
          'https://google.com/?q=duckduckgo.com',
          undefined,
          {
            host: '{r}duckduckgo.com',
          },
        ],
        result: true,
      },
      {
        name: [
          'with regex type flag',
          'without domain-only flag',
          'case insensitive',
          'with path and matching path',
          'with matching container',
          'should match url',
        ],
        args: [
          'https://google.com/?q=duckduckgo.com',
          'some container',
          {
            host: '{r}<some container>duckduckgo.com',
          },
        ],
        result: true,
      },
      {
        name: [
          'with regex type flag',
          'without domain-only flag',
          'case insensitive',
          'with path and matching path',
          'with empty container',
          'should match url',
        ],
        args: [
          'https://google.com/?q=duckduckgo.com',
          '',
          {
            host: '{r}<>duckduckgo.com',
          },
        ],
        result: true,
      },
      {
        name: [
          'with regex type flag',
          'without domain-only flag',
          'case insensitive',
          'with path and matching path',
          'with any container when unspecified',
          'should match url',
        ],
        args: [
          'https://google.com/?q=duckduckgo.com',
          'some container',
          {
            host: '{r}duckduckgo.com',
          },
        ],
        result: true,
      },
      {
        name: [
          'with regex type flag',
          'without domain-only flag',
          'case insensitive',
          'with path and matching path',
          'with mismatched container',
          'should not match url',
        ],
        args: [
          'https://google.com/?q=duckduckgo.com',
          'some container',
          {
            host: '{r}<other container>duckduckgo.com',
          },
        ],
        result: false,
      },

      {
        name: [
          'with regex type flag',
          'without domain-only flag',
          'case insensitive',
          'with path and no match',
          'with no container',
          'should not match url',
        ],
        args: [
          'https://google.com/?q=yahoo.com',
          undefined,
          {
            host: '{r}duckduckgo.com',
          },
        ],
        result: false,
      },
      {
        name: [
          'with regex type flag',
          'without domain-only flag',
          'case insensitive',
          'with path and no match',
          'with matching container',
          'should not match url',
        ],
        args: [
          'https://google.com/?q=yahoo.com',
          'some container',
          {
            host: '{r}<some container>duckduckgo.com',
          },
        ],
        result: false,
      },
      {
        name: [
          'with regex type flag',
          'without domain-only flag',
          'case insensitive',
          'with path and no match',
          'with empty container',
          'should not match url',
        ],
        args: [
          'https://google.com/?q=yahoo.com',
          '',
          {
            host: '{r}<>duckduckgo.com',
          },
        ],
        result: false,
      },
      {
        name: [
          'with regex type flag',
          'without domain-only flag',
          'case insensitive',
          'with path and no match',
          'with any container when unspecified',
          'should not match url',
        ],
        args: [
          'https://google.com/?q=yahoo.com',
          'some container',
          {
            host: '{r}duckduckgo.com',
          },
        ],
        result: false,
      },
      {
        name: [
          'with regex type flag',
          'without domain-only flag',
          'case insensitive',
          'with path and no match',
          'with mismatched container',
          'should not match url',
        ],
        args: [
          'https://google.com/?q=yahoo.com',
          'some container',
          {
            host: '{r}<other container>duckduckgo.com',
          },
        ],
        result: false,
      },
      {
        name: [
          'with regex type flag',
          'without domain-only flag',
          'case sensitive',
          'without path',
          'with no container',
          'should match url',
        ],
        args: [
          'https://ducKDuckgo.com',
          undefined,
          {
            host: '{r}duckduckgo.com',
          },
        ],
        result: true,
      },
      {
        name: [
          'with regex type flag',
          'without domain-only flag',
          'case sensitive',
          'without path',
          'with matching container',
          'should match url',
        ],
        args: [
          'https://ducKDuckgo.com',
          'some container',
          {
            host: '{r}<some container>duckduckgo.com',
          },
        ],
        result: true,
      },
      {
        name: [
          'with regex type flag',
          'without domain-only flag',
          'case sensitive',
          'without path',
          'with empty container',
          'should match url',
        ],
        args: [
          'https://ducKDuckgo.com',
          '',
          {
            host: '{r}<>duckduckgo.com',
          },
        ],
        result: true,
      },
      {
        name: [
          'with regex type flag',
          'without domain-only flag',
          'case sensitive',
          'without path',
          'with any container when unspecified',
          'should match url',
        ],
        args: [
          'https://ducKDuckgo.com',
          'some container',
          {
            host: '{r}duckduckgo.com',
          },
        ],
        result: true,
      },
      {
        name: [
          'with regex type flag',
          'without domain-only flag',
          'case sensitive',
          'without path',
          'with mismatched container',
          'should not match url',
        ],
        args: [
          'https://ducKDuckgo.com',
          'some container',
          {
            host: '{r}<other container>duckduckgo.com',
          },
        ],
        result: false,
      },
      {
        name: [
          'with regex type flag',
          'without domain-only flag',
          'case sensitive',
          'with path and matching domain',
          'with no container',
          'should match url',
        ],
        args: [
          'https://ducKDuckgo.com/?q=search+me+baby',
          undefined,
          {
            host: '{r}duckduckgo.com',
          },
        ],
        result: true,
      },
      {
        name: [
          'with regex type flag',
          'without domain-only flag',
          'case sensitive',
          'with path and matching domain',
          'with matching container',
          'should match url',
        ],
        args: [
          'https://ducKDuckgo.com/?q=search+me+baby',
          'some container',
          {
            host: '{r}<some container>duckduckgo.com',
          },
        ],
        result: true,
      },
      {
        name: [
          'with regex type flag',
          'without domain-only flag',
          'case sensitive',
          'with path and matching domain',
          'with empty container',
          'should match url',
        ],
        args: [
          'https://ducKDuckgo.com/?q=search+me+baby',
          '',
          {
            host: '{r}<>duckduckgo.com',
          },
        ],
        result: true,
      },
      {
        name: [
          'with regex type flag',
          'without domain-only flag',
          'case sensitive',
          'with path and matching domain',
          'with any container when unspecified',
          'should match url',
        ],
        args: [
          'https://ducKDuckgo.com/?q=search+me+baby',
          'some container',
          {
            host: '{r}duckduckgo.com',
          },
        ],
        result: true,
      },
      {
        name: [
          'with regex type flag',
          'without domain-only flag',
          'case sensitive',
          'with path and matching domain',
          'with mismatched container',
          'should not match url',
        ],
        args: [
          'https://ducKDuckgo.com/?q=search+me+baby',
          'some container',
          {
            host: '{r}<other container>duckduckgo.com',
          },
        ],
        result: false,
      },
      {
        name: [
          'with regex type flag',
          'without domain-only flag',
          'case sensitive',
          'with path and matching path',
          'with no container',
          'should not match url',
        ],
        args: [
          'https://gOOgle.com/?q=ducKDuckgo.com',
          undefined,
          {
            host: '{r}duckduckgo.com',
          },
        ],
        result: true,
      },
      {
        name: [
          'with regex type flag',
          'without domain-only flag',
          'case sensitive',
          'with path and matching path',
          'with matching container',
          'should match url',
        ],
        args: [
          'https://gOOgle.com/?q=ducKDuckgo.com',
          'some container',
          {
            host: '{r}<some container>duckduckgo.com',
          },
        ],
        result: true,
      },
      {
        name: [
          'with regex type flag',
          'without domain-only flag',
          'case sensitive',
          'with path and matching path',
          'with empty container',
          'should match url',
        ],
        args: [
          'https://gOOgle.com/?q=ducKDuckgo.com',
          '',
          {
            host: '{r}<>duckduckgo.com',
          },
        ],
        result: true,
      },
      {
        name: [
          'with regex type flag',
          'without domain-only flag',
          'case sensitive',
          'with path and matching path',
          'with any container when unspecified',
          'should match url',
        ],
        args: [
          'https://gOOgle.com/?q=ducKDuckgo.com',
          'some container',
          {
            host: '{r}duckduckgo.com',
          },
        ],
        result: true,
      },
      {
        name: [
          'with regex type flag',
          'without domain-only flag',
          'case sensitive',
          'with path and matching path',
          'with mismatched container',
          'should not match url',
        ],
        args: [
          'https://gOOgle.com/?q=ducKDuckgo.com',
          'some container',
          {
            host: '{r}<other container>duckduckgo.com',
          },
        ],
        result: false,
      },
      {
        name: [
          'with regex type flag',
          'without domain-only flag',
          'case sensitive',
          'with path and no match',
          'with no container',
          'should not match url',
        ],
        args: [
          'https://gOOgle.com/?q=yahOO.com',
          undefined,
          {
            host: '{r}duckduckgo.com',
          },
        ],
        result: false,
      },
      {
        name: [
          'with regex type flag',
          'without domain-only flag',
          'case sensitive',
          'with path and no match',
          'with matching container',
          'should not match url',
        ],
        args: [
          'https://gOOgle.com/?q=yahOO.com',
          'some container',
          {
            host: '{r}<some container>duckduckgo.com',
          },
        ],
        result: false,
      },
      {
        name: [
          'with regex type flag',
          'without domain-only flag',
          'case sensitive',
          'with path and no match',
          'with empty container',
          'should not match url',
        ],
        args: [
          'https://gOOgle.com/?q=yahOO.com',
          '',
          {
            host: '{r}<>duckduckgo.com',
          },
        ],
        result: false,
      },
      {
        name: [
          'with regex type flag',
          'without domain-only flag',
          'case sensitive',
          'with path and no match',
          'with any container when unspecified',
          'should not match url',
        ],
        args: [
          'https://gOOgle.com/?q=yahOO.com',
          'some container',
          {
            host: '{r}duckduckgo.com',
          },
        ],
        result: false,
      },
      {
        name: [
          'with regex type flag',
          'without domain-only flag',
          'case sensitive',
          'with path and no match',
          'with mismatched container',
          'should not match url',
        ],
        args: [
          'https://gOOgle.com/?q=yahOO.com',
          'some container',
          {
            host: '{r}<other container>duckduckgo.com',
          },
        ],
        result: false,
      },
      {
        name: [
          'with regex type flag',
          'with domain-only flag',
          'case insensitive',
          'without path',
          'with no container',
          'should match url',
        ],
        args: [
          'https://duckduckgo.com',
          undefined,
          {
            host: '{rd}duckduckgo.com',
          },
        ],
        result: true,
      },
      {
        name: [
          'with regex type flag',
          'with domain-only flag',
          'case insensitive',
          'without path',
          'with matching container',
          'should match url',
        ],
        args: [
          'https://duckduckgo.com',
          'some container',
          {
            host: '{rd}<some container>duckduckgo.com',
          },
        ],
        result: true,
      },
      {
        name: [
          'with regex type flag',
          'with domain-only flag',
          'case insensitive',
          'without path',
          'with empty container',
          'should match url',
        ],
        args: [
          'https://duckduckgo.com',
          '',
          {
            host: '{rd}<>duckduckgo.com',
          },
        ],
        result: true,
      },
      {
        name: [
          'with regex type flag',
          'with domain-only flag',
          'case insensitive',
          'without path',
          'with any container when unspecified',
          'should match url',
        ],
        args: [
          'https://duckduckgo.com',
          'some container',
          {
            host: '{rd}duckduckgo.com',
          },
        ],
        result: true,
      },
      {
        name: [
          'with regex type flag',
          'with domain-only flag',
          'case insensitive',
          'without path',
          'with mismatched container',
          'should not match url',
        ],
        args: [
          'https://duckduckgo.com',
          'some container',
          {
            host: '{rd}<other container>duckduckgo.com',
          },
        ],
        result: false,
      },
      {
        name: [
          'with regex type flag',
          'with domain-only flag',
          'case insensitive',
          'with path and matching domain',
          'with no container',
          'should match url',
        ],
        args: [
          'https://duckduckgo.com/?q=search+me+baby',
          undefined,
          {
            host: '{rd}duckduckgo.com',
          },
        ],
        result: true,
      },
      {
        name: [
          'with regex type flag',
          'with domain-only flag',
          'case insensitive',
          'with path and matching domain',
          'with matching container',
          'should match url',
        ],
        args: [
          'https://duckduckgo.com/?q=search+me+baby',
          'some container',
          {
            host: '{rd}<some container>duckduckgo.com',
          },
        ],
        result: true,
      },
      {
        name: [
          'with regex type flag',
          'with domain-only flag',
          'case insensitive',
          'with path and matching domain',
          'with empty container',
          'should match url',
        ],
        args: [
          'https://duckduckgo.com/?q=search+me+baby',
          '',
          {
            host: '{rd}<>duckduckgo.com',
          },
        ],
        result: true,
      },
      {
        name: [
          'with regex type flag',
          'with domain-only flag',
          'case insensitive',
          'with path and matching domain',
          'with any container when unspecified',
          'should match url',
        ],
        args: [
          'https://duckduckgo.com/?q=search+me+baby',
          'some container',
          {
            host: '{rd}duckduckgo.com',
          },
        ],
        result: true,
      },
      {
        name: [
          'with regex type flag',
          'with domain-only flag',
          'case insensitive',
          'with path and matching domain',
          'with mismatched container',
          'should not match url',
        ],
        args: [
          'https://duckduckgo.com/?q=search+me+baby',
          'some container',
          {
            host: '{rd}<other container>duckduckgo.com',
          },
        ],
        result: false,
      },
      {
        name: [
          'with regex type flag',
          'with domain-only flag',
          'case insensitive',
          'with path and matching path',
          'with no container',
          'should not match url',
        ],
        args: [
          'https://google.com/?q=duckduckgo.com',
          undefined,
          {
            host: '{rd}duckduckgo.com',
          },
        ],
        result: false,
      },
      {
        name: [
          'with regex type flag',
          'with domain-only flag',
          'case insensitive',
          'with path and matching path',
          'with matching container',
          'should not match url',
        ],
        args: [
          'https://google.com/?q=duckduckgo.com',
          'some container',
          {
            host: '{rd}<some container>duckduckgo.com',
          },
        ],
        result: false,
      },
      {
        name: [
          'with regex type flag',
          'with domain-only flag',
          'case insensitive',
          'with path and matching path',
          'with empty container',
          'should not match url',
        ],
        args: [
          'https://google.com/?q=duckduckgo.com',
          '',
          {
            host: '{rd}<>duckduckgo.com',
          },
        ],
        result: false,
      },
      {
        name: [
          'with regex type flag',
          'with domain-only flag',
          'case insensitive',
          'with path and matching path',
          'with any container when unspecified',
          'should not match url',
        ],
        args: [
          'https://google.com/?q=duckduckgo.com',
          'some container',
          {
            host: '{rd}duckduckgo.com',
          },
        ],
        result: false,
      },
      {
        name: [
          'with regex type flag',
          'with domain-only flag',
          'case insensitive',
          'with path and matching path',
          'with mismatched container',
          'should not match url',
        ],
        args: [
          'https://google.com/?q=duckduckgo.com',
          'some container',
          {
            host: '{rd}<other container>duckduckgo.com',
          },
        ],
        result: false,
      },
      {
        name: [
          'with regex type flag',
          'with domain-only flag',
          'case insensitive',
          'with path and no match',
          'with no container',
          'should not match url',
        ],
        args: [
          'https://google.com/?q=yahoo.com',
          undefined,
          {
            host: '{rd}duckduckgo.com',
          },
        ],
        result: false,
      },
      {
        name: [
          'with regex type flag',
          'with domain-only flag',
          'case insensitive',
          'with path and no match',
          'with matching container',
          'should not match url',
        ],
        args: [
          'https://google.com/?q=yahoo.com',
          'some container',
          {
            host: '{rd}<some container>duckduckgo.com',
          },
        ],
        result: false,
      },
      {
        name: [
          'with regex type flag',
          'with domain-only flag',
          'case insensitive',
          'with path and no match',
          'with empty container',
          'should not match url',
        ],
        args: [
          'https://google.com/?q=yahoo.com',
          '',
          {
            host: '{rd}<>duckduckgo.com',
          },
        ],
        result: false,
      },
      {
        name: [
          'with regex type flag',
          'with domain-only flag',
          'case insensitive',
          'with path and no match',
          'with any container when unspecified',
          'should not match url',
        ],
        args: [
          'https://google.com/?q=yahoo.com',
          'some container',
          {
            host: '{rd}duckduckgo.com',
          },
        ],
        result: false,
      },
      {
        name: [
          'with regex type flag',
          'with domain-only flag',
          'case insensitive',
          'with path and no match',
          'with mismatched container',
          'should not match url',
        ],
        args: [
          'https://google.com/?q=yahoo.com',
          'some container',
          {
            host: '{rd}<other container>duckduckgo.com',
          },
        ],
        result: false,
      },
      {
        name: [
          'with regex type flag',
          'with domain-only flag',
          'case sensitive',
          'without path',
          'with no container',
          'should match url',
        ],
        args: [
          'https://ducKDuckgo.com',
          undefined,
          {
            host: '{rd}duckduckgo.com',
          },
        ],
        result: true,
      },
      {
        name: [
          'with regex type flag',
          'with domain-only flag',
          'case sensitive',
          'without path',
          'with matching container',
          'should match url',
        ],
        args: [
          'https://ducKDuckgo.com',
          'some container',
          {
            host: '{rd}<some container>duckduckgo.com',
          },
        ],
        result: true,
      },
      {
        name: [
          'with regex type flag',
          'with domain-only flag',
          'case sensitive',
          'without path',
          'with empty container',
          'should match url',
        ],
        args: [
          'https://ducKDuckgo.com',
          '',
          {
            host: '{rd}<>duckduckgo.com',
          },
        ],
        result: true,
      },
      {
        name: [
          'with regex type flag',
          'with domain-only flag',
          'case sensitive',
          'without path',
          'with any container when unspecified',
          'should match url',
        ],
        args: [
          'https://ducKDuckgo.com',
          'some container',
          {
            host: '{rd}duckduckgo.com',
          },
        ],
        result: true,
      },
      {
        name: [
          'with regex type flag',
          'with domain-only flag',
          'case sensitive',
          'without path',
          'with mismatched container',
          'should not match url',
        ],
        args: [
          'https://ducKDuckgo.com',
          'some container',
          {
            host: '{rd}<other container>duckduckgo.com',
          },
        ],
        result: false,
      },
      {
        name: [
          'with regex type flag',
          'with domain-only flag',
          'case sensitive',
          'with path and matching domain',
          'with no container',
          'should match url',
        ],
        args: [
          'https://ducKDuckgo.com/?q=search+me+baby',
          undefined,
          {
            host: '{rd}duckduckgo.com',
          },
        ],
        result: true,
      },
      {
        name: [
          'with regex type flag',
          'with domain-only flag',
          'case sensitive',
          'with path and matching domain',
          'with matching container',
          'should match url',
        ],
        args: [
          'https://ducKDuckgo.com/?q=search+me+baby',
          'some container',
          {
            host: '{rd}<some container>duckduckgo.com',
          },
        ],
        result: true,
      },
      {
        name: [
          'with regex type flag',
          'with domain-only flag',
          'case sensitive',
          'with path and matching domain',
          'with empty container',
          'should match url',
        ],
        args: [
          'https://ducKDuckgo.com/?q=search+me+baby',
          '',
          {
            host: '{rd}<>duckduckgo.com',
          },
        ],
        result: true,
      },
      {
        name: [
          'with regex type flag',
          'with domain-only flag',
          'case sensitive',
          'with path and matching domain',
          'with any container when unspecified',
          'should match url',
        ],
        args: [
          'https://ducKDuckgo.com/?q=search+me+baby',
          'some container',
          {
            host: '{rd}duckduckgo.com',
          },
        ],
        result: true,
      },
      {
        name: [
          'with regex type flag',
          'with domain-only flag',
          'case sensitive',
          'with path and matching domain',
          'with mismatched container',
          'should not match url',
        ],
        args: [
          'https://ducKDuckgo.com/?q=search+me+baby',
          'some container',
          {
            host: '{rd}<other container>duckduckgo.com',
          },
        ],
        result: false,
      },
      {
        name: [
          'with regex type flag',
          'with domain-only flag',
          'case sensitive',
          'with path and matching path',
          'with no container',
          'should not match url',
        ],
        args: [
          'https://gOOgle.com/?q=ducKDuckgo.com',
          undefined,
          {
            host: '{rd}duckduckgo.com',
          },
        ],
        result: false,
      },
      {
        name: [
          'with regex type flag',
          'with domain-only flag',
          'case sensitive',
          'with path and matching path',
          'with matching container',
          'should not match url',
        ],
        args: [
          'https://gOOgle.com/?q=ducKDuckgo.com',
          'some container',
          {
            host: '{rd}<some container>duckduckgo.com',
          },
        ],
        result: false,
      },
      {
        name: [
          'with regex type flag',
          'with domain-only flag',
          'case sensitive',
          'with path and matching path',
          'with empty container',
          'should not match url',
        ],
        args: [
          'https://gOOgle.com/?q=ducKDuckgo.com',
          '',
          {
            host: '{rd}<>duckduckgo.com',
          },
        ],
        result: false,
      },
      {
        name: [
          'with regex type flag',
          'with domain-only flag',
          'case sensitive',
          'with path and matching path',
          'with any container when unspecified',
          'should not match url',
        ],
        args: [
          'https://gOOgle.com/?q=ducKDuckgo.com',
          'some container',
          {
            host: '{rd}duckduckgo.com',
          },
        ],
        result: false,
      },
      {
        name: [
          'with regex type flag',
          'with domain-only flag',
          'case sensitive',
          'with path and matching path',
          'with mismatched container',
          'should not match url',
        ],
        args: [
          'https://gOOgle.com/?q=ducKDuckgo.com',
          'some container',
          {
            host: '{rd}<other container>duckduckgo.com',
          },
        ],
        result: false,
      },
      {
        name: [
          'with regex type flag',
          'with domain-only flag',
          'case sensitive',
          'with path and no match',
          'with no container',
          'should not match url',
        ],
        args: [
          'https://gOOgle.com/?q=yahOO.com',
          undefined,
          {
            host: '{rd}duckduckgo.com',
          },
        ],
        result: false,
      },
      {
        name: [
          'with regex type flag',
          'with domain-only flag',
          'case sensitive',
          'with path and no match',
          'with matching container',
          'should not match url',
        ],
        args: [
          'https://gOOgle.com/?q=yahOO.com',
          'some container',
          {
            host: '{rd}<some container>duckduckgo.com',
          },
        ],
        result: false,
      },
      {
        name: [
          'with regex type flag',
          'with domain-only flag',
          'case sensitive',
          'with path and no match',
          'with empty container',
          'should not match url',
        ],
        args: [
          'https://gOOgle.com/?q=yahOO.com',
          '',
          {
            host: '{rd}<>duckduckgo.com',
          },
        ],
        result: false,
      },
      {
        name: [
          'with regex type flag',
          'with domain-only flag',
          'case sensitive',
          'with path and no match',
          'with any container when unspecified',
          'should not match url',
        ],
        args: [
          'https://gOOgle.com/?q=yahOO.com',
          'some container',
          {
            host: '{rd}duckduckgo.com',
          },
        ],
        result: false,
      },
      {
        name: [
          'with regex type flag',
          'with domain-only flag',
          'case sensitive',
          'with path and no match',
          'with mismatched container',
          'should not match url',
        ],
        args: [
          'https://gOOgle.com/?q=yahOO.com',
          'some container',
          {
            host: '{rd}<other container>duckduckgo.com',
          },
        ],
        result: false,
      },
    ];

    for (const tc of testCases) {
      it(tc.name.join(' / '), () => expect(
        utils.matchesSavedMap(tc.args[0], tc.args[1], tc.args[2])
      ).toBe(tc.result));
    }
  });
});
