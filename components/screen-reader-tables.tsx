/**
 * The tables of the guide Screen reader testing, from the same data as the tutorial on the component pages: how to
 * turn the three screen readers on and off, and the key or gesture for every word of the steps.
 */
import { StaticTable } from '@med-o/ui';
import { RichText } from './rich-text';
import { GESTURES, SCREEN_READERS } from './screen-readers';

export function ScreenReaderSetup() {
  return (
    <StaticTable variant="content" caption="Screen readers" captionHidden>
      <thead>
        <tr>
          <th scope="col">Screen reader</th>
          <th scope="col">Runs on</th>
          <th scope="col">Turn it on</th>
          <th scope="col">Turn it off</th>
        </tr>
      </thead>
      <tbody>
        {SCREEN_READERS.map((reader) => (
          <tr key={reader.id}>
            <td>{reader.name}</td>
            <td>{reader.setup}</td>
            <td>
              <RichText text={reader.on} />
            </td>
            <td>
              <RichText text={reader.off} />
            </td>
          </tr>
        ))}
      </tbody>
    </StaticTable>
  );
}

export function ScreenReaderKeys() {
  return (
    <StaticTable variant="content" caption="Keys and gestures" captionHidden>
      <thead>
        <tr>
          <th scope="col">In the steps</th>
          {SCREEN_READERS.map((reader) => (
            <th scope="col" key={reader.id}>
              {reader.name}
            </th>
          ))}
        </tr>
      </thead>
      <tbody>
        {GESTURES.map((gesture) => (
          <tr key={gesture.action}>
            <td>{gesture.action}</td>
            {SCREEN_READERS.map((reader) => (
              <td key={reader.id}>
                <RichText text={gesture.keys[reader.id]} />
              </td>
            ))}
          </tr>
        ))}
      </tbody>
    </StaticTable>
  );
}
