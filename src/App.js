import React, { useState } from 'react';

// Основное приложение
function App() {
  // Начальные данные (к которым впоследствии будем откатываться)
  const startData = [
    {
      id: 1,
      name: 'Node 1',
      children: [
        {
          id: 2,
          name: 'Node 2',
          children: [
            { id: 3, name: 'Node 3' },
            { id: 4, name: 'Node 4' }
          ]
        },
        { id: 5, name: 'Node 5' }
      ]
    },
    {
      id: 6,
      name: 'Node 6',
      children: [
        { id: 7, name: 'Node 7' },
        { id: 8, name: 'Node 8' }
      ]
    }
  ];

  // Объявляем состояния внутри дерева
  const [treeData, setTreeData] = useState(startData); // Текущее состояние в котором находится дерево
  const [selectedId, setSelectedId] = useState(null); // Элемент на котором сейчас "висит" выделение
  const [editingId, setEditingId] = useState(null); // ID элемента который редактируется
  const [editText, setEditText] = useState(''); // Текст для редактирования

  // Счётчик для новых элементов
  const [nodeCounter, setNodeCounter] = useState(9); // Следующий номер после последнего

  // Создать новый ID
  const makeId = () => Date.now();

  // Находим элемент в дереве(будет нужен для определения выделенного элемента)
  const findItem = (items, id) => {
    for (let item of items) {
      if (item.id === id) return item;
      if (item.children) {
        const found = findItem(item.children, id);
        if (found) return found;
      }
    }
    return null;
  };

  // Обновить детей элемента
  const updateChildren = (items, id, newChildren) => {
    return items.map(item => {
      if (item.id === id) {
        return { ...item, children: newChildren };
      }
      if (item.children) {
        return { ...item, children: updateChildren(item.children, id, newChildren) };
      }
      return item;
    });
  };

  // Описываем логику для кнопки добавить
  const handleAdd = () => {
    // Создаём новый элемент с названием "Node №X"
    const newNode = {
      id: makeId(),
      name: `Node ${nodeCounter}`
    };

    // Увеличиваем счётчик Node'ов для следующего элемента
    setNodeCounter(nodeCounter + 1);

    // Если есть выделенный элемент - добавляем ему дочерний
    if (selectedId) {
      const selectedItem = findItem(treeData, selectedId);
      if (selectedItem) {
        const newChildren = selectedItem.children 
          ? [...selectedItem.children, newNode] 
          : [newNode];
        
        setTreeData(updateChildren(treeData, selectedId, newChildren));
      }
    } else {
      // Если нет выделенного - добавляем node в корень древа
      setTreeData([...treeData, newNode]);
    }
  };

  // Логика кнопки Edit
  const handleEdit = () => {
    if (!selectedId) {
      alert('Сначала выделите элемент');
      return;
    }

    const item = findItem(treeData, selectedId);
    if (item) {
      setEditingId(selectedId);
      setEditText(item.name);
    }
  };

  // Сохранение редактирования
  const saveEdit = () => {
    if (!editText.trim()) {
      setEditingId(null);
      return;
    }

    // Функция изменения имени
    const changeName = (items) => {
      return items.map(item => {
        if (item.id === editingId) {
          return { ...item, name: editText };
        }
        if (item.children) {
          return { ...item, children: changeName(item.children) };
        }
        return item;
      });
    };

    setTreeData(changeName([...treeData]));
    setEditingId(null);
  };

  // Логика кнопки Remove
  const handleDelete = () => {
    if (!selectedId) {
      alert('Сначала выделите элемент');
      return;
    }

    if (!window.confirm('Удалить этот элемент?')) {
      return;
    }

    // Функция удаления
    const removeItem = (items) => {
      return items.filter(item => {
        if (item.id === selectedId) return false;
        if (item.children) {
          item.children = removeItem(item.children);
        }
        return true;
      });
    };

    setTreeData(removeItem([...treeData]));
    setSelectedId(null);
    setEditingId(null);
  };

  //Логика кнопки Reset
  const handleReset = () => {
    //Спрашиваем про reset
    if (window.confirm('Эльф Неревар спрашивает: Вы уверены, что хотите вернуть древо элементов в начальное состояние?')) {
      //Возвращаем древо к начальному состоянию
      setTreeData(startData);
      //Обнуляем передаваемые поля
      setSelectedId(null);
      setEditingId(null);
      setEditText('');
      setNodeCounter(9);
    }
  };

  // Компонент для отрисовки отдельного элемента дерева
  function TreeNode({ node, depth = 0 }) {
    const isSelected = node.id === selectedId;
    const isEditing = node.id === editingId;

    return (
      <div>
        {/* Отступ слева увеличивающийся с вложением дерева */}
        <div style={{ marginLeft: depth * 20 }}>
          {/* Блок элемента Node */}
          <div 
            style={{ 
              display: 'flex',
              alignItems: 'center',
              padding: '5px 10px',
              backgroundColor: isSelected ? '#cfeacf' : 'white',
              border: isSelected ? '2px solid #3caa3c' : 'none',
              margin: '2px 0',
              cursor: 'pointer',
              minHeight: '30px'
            }}
            onClick={() => {
              setSelectedId(selectedId === node.id ? null : node.id);
              setEditingId(null); // Сбрасываем редактирование если выбрали другой элемент древа
            }}
          >
            {/* Отображаем имя элемента, или поле для редактирование если нажали edit */}
            {isEditing ? (
              <input
                type="text"
                value={editText}
                onChange={(e) => setEditText(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter') saveEdit();
                  if (e.key === 'Escape') setEditingId(null);
                }}
                autoFocus
                style={{
                  flex: 1,
                  padding: '3px',
                  border: '1px solid #2196f3'
                }}
              />
            ) : (
              <>
                <span>{node.name}</span>
                {isSelected && (
                  <span style={{ marginLeft: '10px', color: '#2196f3' }}/>
                )}
              </>
            )}
          </div>
        </div>
        
        {/* Проверяем есть ли дочерние ветви и отображаем их */}
        {node.children && node.children.length > 0 && (
          <div>
            {node.children.map(child => (
              <TreeNode
                key={child.id}
                node={child}
                depth={depth + 1}
              />
            ))}
          </div>
        )}
      </div>
    );
  }

  // Отрисовка приложения
  return (
    <div style={{ 
      padding: '20px', 
      color: '#3caa3c', 
      fontFamily: 'Arial' 
      }}>
      {/* Заголовок Tree */}
      <h1 style={{
        textAlign: 'center',
        padding: '15px',
        border: '2px solid #3caa3c',
        fontSize: '20px',  
        marginBottom: '-10px'
      }}>Tree</h1>
      
      {/* Тут стили для дерева */}
      <div style={{ 
        border: '2px solid #3caa3c', 
        padding: '15px',
        backgroundColor: 'white',
        minHeight: '300px'
      }}>

        {treeData.length === 0 ? (
          <p style={{ color: '#3caa3c', fontStyle: 'Arial' }}>
            D:
          </p>
        ) : (
          treeData.map(node => (
            <TreeNode key={node.id} node={node} />
          ))
        )}
      </div>
      
      {/* Кнопки управления */}
      <div style={{ 
        padding: '10px 20px', 
        border: '2px solid #3caa3c', 
        borderTop: 'none' }}>
        {/*Кнопка Add*/}
        <button 
          onClick={handleAdd}
          style={{
            padding: '4px 8px',
            backgroundColor: 'white',
            color: '#3caa3c',
            border: '2px solid #3caa3c',
            marginRight: '10px',
            cursor: 'pointer',
            fontSize: '18px'
          }}
        >
          Add
        </button>

        {/*Кнопка Remove*/}
        <button 
          onClick={handleDelete}
          disabled={!selectedId}
          style={{
            padding: '4px 8px',
            backgroundColor: 'white',
            color: '#3caa3c',
            border: '2px solid #3caa3c',
            marginRight: '10px',
            cursor: 'pointer',
            fontSize: '18px',
            opacity: !selectedId ? 0.5 : 1
          }}
        >
          Remove
        </button>

        {/*Кнопка Edit*/}
        <button 
          onClick={handleEdit}
          disabled={!selectedId || editingId === selectedId}
          style={{
            padding: '4px 8px',
            backgroundColor: 'white',
            color: '#3caa3c',
            border: '2px solid #3caa3c',
            marginRight: '10px',
            cursor: 'pointer',
            fontSize: '18px',
            opacity: (!selectedId || editingId === selectedId) ? 0.5 : 1
          }}
        >
          Edit
        </button>
        
        {/*Кнопка Reser*/}
        <button 
          onClick={handleReset}
          style={{
            padding: '4px 8px',
            backgroundColor: 'white',
            color: '#3caa3c',
            border: '2px solid #3caa3c',
            cursor: 'pointer',
            fontSize: '18px',
          }}
        >
          Reset
        </button>
      </div>

      {/*Подсказка по кнопкам*/}
      {(!selectedId) && (!editingId) && (
        <div style={{
          padding: '10px',
          backgroundColor: 'white',
          border: '2px solid #3caa3c',
          borderTop: 'none',
          fontSize: '18px'
        }}>
          <strong>Buttons:</strong> Press "Add" to add node. Click on the node to highlight it. Press "Reset" to set inner-state of a tree.
        </div>
      )}

      {/*Подсказка по выделению элемента*/}
      {selectedId && (!editingId) && (
        <div style={{
          padding: '10px',
          backgroundColor: 'white',
          border: '2px solid #3caa3c',
          borderTop: 'none',
          fontSize: '18px'
        }}>
          <strong>Highlight:</strong> Click again to de-highlight. Press "Add" to add child-node. Press "Remove" to delete node. Press "Edit" to rename node.
        </div>
      )}

      {/* Подсказка про редактирование */}
      {editingId && (
        <div style={{
          padding: '10px',
          backgroundColor: 'white',
          border: '2px solid #3caa3c',
          borderTop: 'none',
          fontSize: '18px'
        }}>
          <strong>Edit:</strong> Edit the name and press "Enter" to save changes or Esc to decline
        </div>
      )}


    </div>
  );
}

export default App;