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

using Avalonia;
using System;
using System.Linq;
using DSA.Core.Indexing;
using DSA.Core.Models;
using DSA.Core.Search;
using DSA.Core.Settings;

namespace DSA.Avalonia;

sealed class Program
{
    [STAThread]
    public static void Main(string[] args)
    {
        if (args.Contains("--test-search"))
        {
            Console.WriteLine("[DSA Linux Search Verification Test]");
            var settings = new AppSettings();
            var indexManager = new IndexManager();
            var searchEngine = new SearchEngine();

            Console.WriteLine("Building index...");
            int total = indexManager.BuildIndexAsync(settings).GetAwaiter().GetResult();
            Console.WriteLine($"Indexing Complete: {total:N0} items indexed.");

            string query = args.FirstOrDefault(a => a != "--test-search") ?? ".so";
            Console.WriteLine($"\nSearching for query: '{query}'");
            var files = indexManager.GetIndexedFiles();
            var results = searchEngine.Search(files, query, SortColumn.Size, false, 5);

            Console.WriteLine($"Found top {results.Count} results:");
            foreach (var r in results)
            {
                Console.WriteLine($" - {r.Name} ({r.FormattedSize}) => {r.FullPath}");
            }
            return;
        }

        BuildAvaloniaApp().StartWithClassicDesktopLifetime(args);
    }

    public static AppBuilder BuildAvaloniaApp()
        => AppBuilder.Configure<App>()
            .UsePlatformDetect()
            .WithInterFont()
            .LogToTrace();
}
