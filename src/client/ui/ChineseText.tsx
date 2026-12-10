/** Apply study typography only to Hanzi runs, preserving mixed Latin labels. */
export function ChineseText({ text }: { text: string | undefined }) {
  return (
    <>
      {text?.split(/(\p{Script=Han}+)/u).map((part, index) =>
        /\p{Script=Han}/u.test(part) ? (
          <span className="chinese-text" key={index}>
            {part}
          </span>
        ) : (
          part
        ),
      )}
    </>
  );
}
