import { forwardRef, useEffect, useState } from 'react';
import {
  Box,
  Button,
  Field,
  Flex,
  Grid,
  Loader,
  TextInput,
  Typography,
} from '@strapi/design-system';
import { useFetchClient } from '@strapi/strapi/admin';

const getMessage = (message) =>
  typeof message === 'string' ? message : message?.defaultMessage ?? '';

const IconSelectorInput = forwardRef(
  (
    {
      disabled = false,
      error,
      hint,
      intlLabel,
      name,
      onChange,
      placeholder,
      required = false,
      value,
    },
    ref
  ) => {
    const { get } = useFetchClient();
    const [search, setSearch] = useState('');
    const [icons, setIcons] = useState([]);
    const [isSearching, setIsSearching] = useState(false);
    const [selectingIcon, setSelectingIcon] = useState('');
    const [requestError, setRequestError] = useState('');
    const selectedIcon =
      value && typeof value.name === 'string' && typeof value.svg === 'string'
        ? value
        : null;
    const label = getMessage(intlLabel) || name;
    const query = search.trim();

    useEffect(() => {
      if (!query) {
        setIcons([]);
        setIsSearching(false);
        setRequestError('');
        return undefined;
      }

      let isCurrent = true;
      setIcons([]);
      setIsSearching(true);
      setRequestError('');
      const timeoutId = setTimeout(() => {
        get('/icon-selector/icons', { params: { search: query } })
          .then(({ data }) => {
            if (isCurrent) {
              setIcons(data.data);
            }
          })
          .catch((loadError) => {
            if (isCurrent) {
              setRequestError(
                loadError.response?.data?.error?.message ??
                  loadError.message ??
                  'Unable to search icons.'
              );
            }
          })
          .finally(() => {
            if (isCurrent) {
              setIsSearching(false);
            }
          });
      }, 250);

      return () => {
        isCurrent = false;
        clearTimeout(timeoutId);
      };
    }, [get, query]);

    const selectIcon = async (iconName) => {
      setSelectingIcon(iconName);
      setRequestError('');

      try {
        const { data } = await get(
          `/icon-selector/icons/${encodeURIComponent(iconName)}`
        );
        onChange({
          target: {
            name,
            type: 'json',
            value: data.data,
          },
        });
        setSearch('');
        setIcons([]);
      } catch (loadError) {
        setRequestError(
          loadError.response?.data?.error?.message ??
            loadError.message ??
            'Unable to load the selected icon.'
        );
      } finally {
        setSelectingIcon('');
      }
    };

    const clearSelection = () => {
      onChange({
        target: {
          name,
          type: 'json',
          value: null,
        },
      });
    };

    return (
      <Field.Root name={name} error={error} hint={hint} required={required}>
        <Field.Label>{label}</Field.Label>
        <Flex direction="column" alignItems="stretch" gap={3}>
          <TextInput
            ref={ref}
            id={name}
            aria-label={`${label} search`}
            placeholder={getMessage(placeholder) || 'Search SVG icons'}
            value={search}
            disabled={disabled}
            onChange={(event) => setSearch(event.target.value)}
          />

          {selectedIcon && (
            <Flex
              alignItems="center"
              justifyContent="space-between"
              background="neutral100"
              hasRadius
              padding={3}
              gap={3}
            >
              <Flex alignItems="center" gap={3}>
                <Box
                  as="img"
                  src={`/icons/${encodeURIComponent(selectedIcon.name)}.svg`}
                  alt=""
                  width="32px"
                  height="32px"
                />
                <Box>
                  <Typography variant="sigma" textColor="neutral600">
                    Selected icon
                  </Typography>
                  <Typography variant="pi">{selectedIcon.name}</Typography>
                </Box>
              </Flex>
              <Button
                type="button"
                variant="tertiary"
                size="S"
                disabled={disabled}
                onClick={clearSelection}
              >
                Clear
              </Button>
            </Flex>
          )}

          {query && (
            <Box>
              {isSearching ? (
                <Flex justifyContent="center" padding={4}>
                  <Loader>Searching icons</Loader>
                </Flex>
              ) : requestError ? null : icons.length > 0 ? (
                <>
                  <Typography variant="pi" textColor="neutral600">
                    Search results (up to 48)
                  </Typography>
                  <Grid.Root gridCols={4} gap={3} marginTop={2}>
                    {icons.map((icon) => (
                      <Grid.Item col={1} key={icon.name}>
                        <button
                          type="button"
                          aria-label={`Select ${icon.name}`}
                          disabled={disabled || selectingIcon !== ''}
                          onClick={() => selectIcon(icon.name)}
                          style={{
                            alignItems: 'center',
                            background: '#ffffff',
                            border: '1px solid #dcdce4',
                            borderRadius: '4px',
                            color: 'inherit',
                            cursor: disabled ? 'not-allowed' : 'pointer',
                            display: 'flex',
                            flexDirection: 'column',
                            gap: '8px',
                            minHeight: '88px',
                            padding: '12px 8px',
                            width: '100%',
                          }}
                        >
                          <img
                            src={`/icons/${encodeURIComponent(icon.name)}.svg`}
                            alt=""
                            width="32"
                            height="32"
                          />
                          <span>{icon.name}</span>
                        </button>
                      </Grid.Item>
                    ))}
                  </Grid.Root>
                </>
              ) : (
                <Typography variant="pi" textColor="neutral600">
                  No matching icons found.
                </Typography>
              )}
            </Box>
          )}

          {requestError && (
            <Typography variant="pi" textColor="danger600" role="alert">
              {requestError}
            </Typography>
          )}
        </Flex>
        <Field.Hint />
        <Field.Error />
      </Field.Root>
    );
  }
);

IconSelectorInput.displayName = 'IconSelectorInput';

export default IconSelectorInput;
