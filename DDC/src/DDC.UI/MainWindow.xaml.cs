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

using System.Windows;
using DDC.Core.Models;
using DDC.UI.ViewModels;

namespace DDC.UI;

/// <summary>
/// Interaction logic for MainWindow.xaml
/// </summary>
public partial class MainWindow : Window
{
    public MainViewModel ViewModel { get; }

    public MainWindow(MainViewModel viewModel)
    {
        InitializeComponent();
        ViewModel = viewModel;
        DataContext = viewModel;
    }

    private void TreeView_SelectedItemChanged(object sender, RoutedPropertyChangedEventArgs<object> e)
    {
        if (e.NewValue is DiskItem item)
        {
            ViewModel.SelectedNode = item;
        }
    }

    private void DataGrid_MouseDoubleClick(object sender, System.Windows.Input.MouseButtonEventArgs e)
    {
        if (ViewModel.SelectedNode != null && ViewModel.SelectedNode.IsDirectory)
        {
            // 더블 클릭 시 해당 폴더가 선택 노드로 갱신
            ViewModel.UpdateGridItems();
        }
    }

    private void TreemapControl_ItemClicked(object sender, DiskItem item)
    {
        if (item != null)
        {
            ViewModel.SelectedNode = item;
        }
    }
}