// Copyright 2026 Dotori Tools
//
// Licensed under the Apache License, Version 2.0 (the "License");
// you may not use this file except in compliance with the License.
// You may obtain a copy of the License at
//
//     http://www.apache.org/licenses/LICENSE-2.0
//
// Unless required by applicable law or agreed to in writing, software
// distributed under the License is distributed on an "AS IS" BASIS,
// WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
// See the License for the specific language governing permissions and
// limitations under the License.

using System;
using System.Collections.Concurrent;
using System.Collections.Generic;
using System.Linq;
using System.Text.RegularExpressions;
using System.Threading;
using System.Threading.Tasks;
using DSA.Core.Models;

namespace DSA.Core.Search
{
    public enum SortColumn
    {
        Name,
        Path,
        Size,
        LastModified
    }

    public class SearchEngine
    {
        public List<FileItem> Search(
            IReadOnlyList<FileItem> source,
            string rawQuery,
            SortColumn sortBy = SortColumn.Name,
            bool sortAscending = true,
            int maxResults = 10000,
            CancellationToken cancellationToken = default)
        {
            if (source == null || source.Count == 0)
                return new List<FileItem>();

            rawQuery = rawQuery?.Trim() ?? string.Empty;

            // 검색어가 비어있을 때는 상위 결과 반환
            if (string.IsNullOrWhiteSpace(rawQuery))
            {
                var topSlice = source.Take(maxResults);
                return SortResults(topSlice, sortBy, sortAscending).ToList();
            }

            var terms = rawQuery.Split(' ', StringSplitOptions.RemoveEmptyEntries);
            var predicates = new List<Func<FileItem, bool>>();

            foreach (var term in terms)
            {
                // 1. *.ext 패턴 고속 감지
                if (term.StartsWith("*.") && term.Length > 2 && !term[2..].Contains('*') && !term[2..].Contains('?'))
                {
                    string ext = term[1..]; // ".zip"
                    predicates.Add(item => !item.IsDirectory && item.Extension.Equals(ext, StringComparison.OrdinalIgnoreCase));
                }
                // 2. .ext 패턴
                else if (term.StartsWith('.') && term.Length > 1 && !term.Contains('*') && !term.Contains('?'))
                {
                    predicates.Add(item => !item.IsDirectory && item.Extension.Equals(term, StringComparison.OrdinalIgnoreCase));
                }
                // 3. 와일드카드 (* or ?) 패턴
                else if (term.Contains('*') || term.Contains('?'))
                {
                    string regexPattern = "^" + Regex.Escape(term)
                        .Replace(@"\*", ".*")
                        .Replace(@"\?", ".") + "$";
                    var regex = new Regex(regexPattern, RegexOptions.IgnoreCase | RegexOptions.Compiled);
                    predicates.Add(item => regex.IsMatch(item.Name));
                }
                // 4. 일반 서브스트링 검색
                else
                {
                    predicates.Add(item => item.Name.Contains(term, StringComparison.OrdinalIgnoreCase));
                }
            }

            // 고속 병렬 필터링
            var resultsBag = new ConcurrentBag<FileItem>();
            int foundCount = 0;

            Parallel.ForEach(
                Partitioner.Create(0, source.Count),
                (range, loopState) =>
                {
                    for (int i = range.Item1; i < range.Item2; i++)
                    {
                        if (cancellationToken.IsCancellationRequested || Volatile.Read(ref foundCount) >= maxResults)
                        {
                            loopState.Stop();
                            return;
                        }

                        var item = source[i];
                        bool matchAll = true;

                        for (int p = 0; p < predicates.Count; p++)
                        {
                            if (!predicates[p](item))
                            {
                                matchAll = false;
                                break;
                            }
                        }

                        if (matchAll)
                        {
                            resultsBag.Add(item);
                            Interlocked.Increment(ref foundCount);
                        }
                    }
                });

            // 정렬 적용
            return SortResults(resultsBag, sortBy, sortAscending).Take(maxResults).ToList();
        }

        private IEnumerable<FileItem> SortResults(IEnumerable<FileItem> items, SortColumn column, bool ascending)
        {
            return column switch
            {
                SortColumn.Name => ascending ? items.OrderBy(x => x.Name, StringComparer.OrdinalIgnoreCase)
                                             : items.OrderByDescending(x => x.Name, StringComparer.OrdinalIgnoreCase),
                SortColumn.Path => ascending ? items.OrderBy(x => x.Path, StringComparer.OrdinalIgnoreCase)
                                             : items.OrderByDescending(x => x.Path, StringComparer.OrdinalIgnoreCase),
                SortColumn.Size => ascending ? items.OrderBy(x => x.Size)
                                             : items.OrderByDescending(x => x.Size),
                SortColumn.LastModified => ascending ? items.OrderBy(x => x.LastModified)
                                                     : items.OrderByDescending(x => x.LastModified),
                _ => items
            };
        }
    }
}
