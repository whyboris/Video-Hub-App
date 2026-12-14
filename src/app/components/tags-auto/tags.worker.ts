/// <reference lib="webworker" />

addEventListener('message', received);

function received(message: any): void {

  if (message.data.task === 1) {
    // console.log('task1');
    postMessage(getPotentialTwoWordTags(message.data.onlyFileNames, message.data.oneWordFreqMap));

  } else if (message.data.task === 2) {
    // console.log('task2');
    postMessage(getCleanTwoWordMap(message.data.potentialTwoWordMap, message.data.onlyFileNames));

  }
}

/**
 * Create the `twoWordFreqMap` by using the `potentialTwoWordMap` word map
 * Recount actual occurrences
 *
 * Counts, in a single pass over the file names, in how many files each
 * candidate pair appears as two adjacent words. Previously every candidate
 * pair rescanned every file name, so the cost grew with
 * (number of candidate pairs) x (number of files).
 */
function getCleanTwoWordMap(
  potentialTwoWordMap: Map<string, number>,
  onlyFileNames: string[]
): Map<string, number> {

  const twoWordFreqMap: Map<string, number> = new Map();

  onlyFileNames.forEach((fileName: string) => {

    const filenameWordArray: string[] = fileName.split(' ');
    const pairsSeenInFile: Set<string> = new Set();

    for (let i = 0; i < filenameWordArray.length - 1; i++) {

      const twoWordPair: string = filenameWordArray[i] + ' ' + filenameWordArray[i + 1];
      const potentialOccurrences: number | undefined = potentialTwoWordMap.get(twoWordPair);

      if (potentialOccurrences !== undefined && potentialOccurrences > 3 && !pairsSeenInFile.has(twoWordPair)) {
        pairsSeenInFile.add(twoWordPair);
        twoWordFreqMap.set(twoWordPair, (twoWordFreqMap.get(twoWordPair) || 0) + 1);
      }
    }
  });

  return twoWordFreqMap;
}

/**
 * Find potential two-word tags based on single word tags
 *
 * Counts, in a single pass over the file names, in how many files each pair
 * of adjacent words appears, keeping only pairs where both words are in
 * `oneWordFreqMap`. Previously every word in `oneWordFreqMap` rescanned
 * every file name, so the cost grew with
 * (number of distinct words) x (number of files).
 *
 * @param onlyFileNames
 * @param oneWordFreqMap
 */
function getPotentialTwoWordTags(
  onlyFileNames: string[],
  oneWordFreqMap: Map<string, number>
): Map<string, number> {

  const potentialTwoWordMap: Map<string, number> = new Map();

  onlyFileNames.forEach((fileName: string) => {

    const filenameWordArray: string[] = fileName.split(' ');
    const pairsSeenInFile: Set<string> = new Set();

    for (let i = 0; i < filenameWordArray.length - 1; i++) {

      const firstWord: string = filenameWordArray[i];
      const secondWord: string = filenameWordArray[i + 1];

      if (oneWordFreqMap.has(firstWord) && oneWordFreqMap.has(secondWord)) {

        const twoWordPair: string = firstWord + ' ' + secondWord;

        if (!pairsSeenInFile.has(twoWordPair)) {
          pairsSeenInFile.add(twoWordPair);
          potentialTwoWordMap.set(twoWordPair, (potentialTwoWordMap.get(twoWordPair) || 0) + 1);
        }
      }
    }
  });

  return potentialTwoWordMap;
}
